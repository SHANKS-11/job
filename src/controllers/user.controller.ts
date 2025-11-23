import { Request, Response, NextFunction } from 'express';
import User from '../models/User';

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const user: any = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Not found' });
    const mobile = user.getDecryptedMobile ? user.getDecryptedMobile() : null;
    const out = { ...user.toObject(), mobileNumber: mobile };
    res.json({ user: out });
  } catch (err) { next(err); }
};

export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const updates: any = {};
    const allowed = ['mobileNumber','DOB','firstName','lastName','gender'];
    for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];
    const user: any = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
    const mobile = user.getDecryptedMobile ? user.getDecryptedMobile() : null;
    res.json({ user: { ...user.toObject(), mobileNumber: mobile } });
  } catch (err) { next(err); }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const user: any = await User.findById(id).select('firstName lastName profilePic coverPic mobileNumber');
    if (!user) return res.status(404).json({ message: 'Not found' });
    const mobile = user.getDecryptedMobile ? user.getDecryptedMobile() : null;
    res.json({ profile: { userName: user.username, mobileNumber: mobile, profilePic: user.profilePic, coverPic: user.coverPic } });
  } catch (err) { next(err); }
};

export const updatePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const { oldPassword, newPassword } = req.body;
    const user: any = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Not found' });
    const ok = await user.comparePassword(oldPassword);
    if (!ok) return res.status(400).json({ message: 'Invalid old password' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) { next(err); }
};
