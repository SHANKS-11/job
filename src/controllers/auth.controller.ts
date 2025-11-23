import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const signAccess = (user: any) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: process.env.JWT_ACCESS_EXPIRES || '1h' });
const signRefresh = (user: any) => jwt.sign({ id: user._id, role: user.role, iat: Date.now() }, process.env.JWT_SECRET || 'secret', { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' });

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, email, password, mobileNumber } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email exists' });
    // create OTP
    const code = Math.floor(100000 + Math.random()*900000).toString();
    const hashed = crypto.createHash('sha256').update(code).digest('hex');
    const expiresIn = new Date(Date.now() + 10*60*1000);
    const user = new User({ firstName, lastName, email, password, mobileNumber, OTP: [{ code: hashed, type: 'confirmEmail', expiresIn }] });
    await user.save();
    // TODO: send OTP via email (omitted)
    return res.status(201).json({ message: 'Registered. OTP sent (check logs in dev)', otp: code });
  } catch (err) { next(err); }
};

export const confirmOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, code } = req.body;
    const user: any = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const now = new Date();
    const otp = user.OTP?.find((o: any) => o.type === 'confirmEmail');
    if (!otp) return res.status(400).json({ message: 'No OTP found' });
    if (new Date(otp.expiresIn) < now) return res.status(400).json({ message: 'OTP expired' });
    const hashed = crypto.createHash('sha256').update(code).digest('hex');
    if (hashed !== otp.code) return res.status(400).json({ message: 'Invalid OTP' });
    user.isConfirmed = true;
    user.OTP = user.OTP.filter((o: any) => o.type !== 'confirmEmail');
    await user.save();
    res.json({ message: 'Email confirmed' });
  } catch (err) { next(err); }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user: any = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const access = signAccess(user);
    const refresh = signRefresh(user);
    res.json({ access, refresh });
  } catch (err) { next(err); }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refresh } = req.body;
    if (!refresh) return res.status(400).json({ message: 'Refresh required' });
    const payload: any = jwt.verify(refresh, process.env.JWT_SECRET || 'secret') as any;
    const user: any = await User.findById(payload.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // check changeCredentialTime
    if (user.changeCredentialTime && payload.iat && (user.changeCredentialTime.getTime() > payload.iat)) {
      return res.status(401).json({ message: 'Credentials changed, login again' });
    }
    const access = signAccess(user);
    res.json({ access });
  } catch (err) { next(err); }
};

export const sendForgetOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    const user: any = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const code = Math.floor(100000 + Math.random()*900000).toString();
    const hashed = crypto.createHash('sha256').update(code).digest('hex');
    const expiresIn = new Date(Date.now() + 10*60*1000);
    user.OTP.push({ code: hashed, type: 'forgetPassword', expiresIn });
    await user.save();
    // TODO: send code via email
    res.json({ message: 'OTP sent', otp: code });
  } catch (err) { next(err); }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, code, newPassword } = req.body;
    const user: any = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const otp = user.OTP?.find((o: any) => o.type === 'forgetPassword');
    if (!otp) return res.status(400).json({ message: 'No OTP' });
    if (new Date(otp.expiresIn) < new Date()) return res.status(400).json({ message: 'Expired' });
    const hashed = crypto.createHash('sha256').update(code).digest('hex');
    if (hashed !== otp.code) return res.status(400).json({ message: 'Invalid OTP' });
    user.password = newPassword;
    user.OTP = user.OTP.filter((o: any) => o.type !== 'forgetPassword');
    await user.save();
    res.json({ message: 'Password reset' });
  } catch (err) { next(err); }
};
