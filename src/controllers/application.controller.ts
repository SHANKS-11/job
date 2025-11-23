import { Request, Response, NextFunction } from 'express';
import Application from '../models/Application';

export const getMyApplications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const apps = await Application.find({ userId: user.id }).populate('jobId');
    res.json({ applications: apps });
  } catch (err) { next(err); }
};
