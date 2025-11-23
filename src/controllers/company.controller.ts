import { Request, Response, NextFunction } from 'express';
import Company from '../models/Company';

export const createCompany = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { companyName, companyEmail } = req.body;
    const exists = await Company.findOne({ $or: [{ companyName }, { companyEmail }] });
    if (exists) return res.status(400).json({ message: 'Company name or email exists' });
    const createdBy = (req as any).user.id;
    const c = await Company.create({ ...req.body, createdBy });
    res.status(201).json({ company: c });
  } catch (err) { next(err); }
};

export const getCompanyWithJobs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const company = await Company.findById(id).populate('jobs');
    if (!company) return res.status(404).json({ message: 'Not found' });
    res.json({ company });
  } catch (err) { next(err); }
};

export const updateCompany = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const company = await Company.findById(id);
    if (!company) return res.status(404).json({ message: 'Not found' });
    const userId = (req as any).user.id;
    if (company.createdBy?.toString() !== userId) return res.status(403).json({ message: 'Forbidden' });
    // disallow legalAttachment change
    delete req.body.legalAttachment;
    const updated = await Company.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ company: updated });
  } catch (err) { next(err); }
};

export const softDeleteCompany = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const company = await Company.findById(id);
    if (!company) return res.status(404).json({ message: 'Not found' });
    const userId = (req as any).user.id;
    const role = (req as any).user.role;
    if (role !== 'Admin' && company.createdBy?.toString() !== userId) return res.status(403).json({ message: 'Forbidden' });
    company.deletedAt = new Date();
    await company.save();
    res.json({ message: 'Company soft-deleted' });
  } catch (err) { next(err); }
};

export const searchCompany = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = req.query.q as string || '';
    const companies = await Company.find({ companyName: { $regex: q, $options: 'i' } });
    res.json({ companies });
  } catch (err) { next(err); }
};
