import { Request, Response, NextFunction } from 'express';
import Job from '../models/Job';
import Application from '../models/Application';

export const createJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const payload = { ...req.body, addedBy: user.id, companyId: req.body.companyId || user.companyProfile };
    const job = await Job.create(payload);
    res.status(201).json({ job });
  } catch (err) { next(err); }
};

export const updateJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Not found' });
    const user = (req as any).user;
    if (job.addedBy?.toString() !== user.id) return res.status(403).json({ message: 'Forbidden' });
    const updated = await Job.findByIdAndUpdate(job._id, req.body, { new: true });
    res.json({ job: updated });
  } catch (err) { next(err); }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Not found' });
    const user = (req as any).user;
    // check HR belongs to same company omitted for brevity
    if (job.addedBy?.toString() !== user.id && user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    await Job.findByIdAndDelete(job._id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};

export const getJobs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '10', q, companyName, workingTime, jobLocation, seniorityLevel, jobTitle, technicalSkills } = req.query as any;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter: any = {};
    if (workingTime) filter.workingTime = workingTime;
    if (jobLocation) filter.jobLocation = jobLocation;
    if (seniorityLevel) filter.seniorityLevel = seniorityLevel;
    if (jobTitle) filter.jobTitle = { $regex: jobTitle, $options: 'i' };
    if (technicalSkills) filter.technicalSkills = { $in: technicalSkills.split(',').map((s:string)=>s.trim()) };
    if (companyName) {
      // search companies and map to companyId - omitted for brevity
    }
    const total = await Job.countDocuments(filter);
    const data = await Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    res.json({ data, meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total/parseInt(limit)) }});
  } catch (err) { next(err); }
};

export const getJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await Job.findById(req.params.id).populate('applications');
    if (!job) return res.status(404).json({ message: 'Not found' });
    res.json({ job });
  } catch (err) { next(err); }
};

export const getApplicationsForJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const job = await Job.findById(req.params.id).populate({ path: 'applications', populate: { path: 'userId', select: 'firstName lastName email' } });
    if (!job) return res.status(404).json({ message: 'Not found' });
    const { page = '1', limit = '10' } = req.query as any;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const apps = await Application.find({ jobId: job._id }).populate('userId').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit));
    const total = await Application.countDocuments({ jobId: job._id });
    res.json({ data: apps, meta: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total/parseInt(limit)) }});
  } catch (err) { next(err); }
};

export const applyJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (user.role !== 'User') return res.status(403).json({ message: 'Only users can apply' });
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Not found' });
    const existing = await Application.findOne({ jobId: job._id, userId: user.id });
    if (existing) return res.status(400).json({ message: 'Already applied' });
    const app = await Application.create({ jobId: job._id, userId: user.id, userCV: req.body.userCV });
    // emit socket
    const io = req.app.get('io');
    io.to(String(job.companyId)).emit('new_application', { jobId: job._id, applicant: user.id });
    res.status(201).json({ application: app });
  } catch (err) { next(err); }
};

export const decideApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'
    const app = await Application.findById(id).populate('userId');
    if (!app) return res.status(404).json({ message: 'Not found' });
    app.status = action === 'accept' ? 'accepted' : 'rejected';
    await app.save();
    // TODO: send email
    res.json({ application: app });
  } catch (err) { next(err); }
};
