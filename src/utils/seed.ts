import 'dotenv/config';
import connectDB from '../config/db';
import User from '../models/User';
import Company from '../models/Company';
import Job from '../models/Job';

const run = async () => {
  await connectDB();
  await User.deleteMany(); await Company.deleteMany(); await Job.deleteMany();
  const admin = await User.create({ firstName: 'Admin', lastName: 'One', email: 'admin@local', password: 'password', role: 'Admin' });
  const compOwner = await User.create({ firstName: 'Owner', lastName: 'Co', email: 'owner@co', password: 'password', role: 'CompanyOwner' });
  const company = await Company.create({ companyName: 'Acme', companyEmail: 'acme@co', createdBy: compOwner._id });
  (compOwner as any).companyProfile = company._id; await compOwner.save();
  await Job.create({ jobTitle: 'Backend', companyId: company._id, addedBy: compOwner._id });
  console.log('seed done'); process.exit(0);
};
run().catch(err=>{ console.error(err); process.exit(1); });
