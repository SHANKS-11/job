import mongoose, { Schema } from 'mongoose';
const companySchema = new Schema({
  companyName: { type: String, required: true, unique: true },
  description: { type: String },
  industry: { type: String },
  address: { type: String },
  numberOfEmployees: { type: String },
  companyEmail: { type: String, unique: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  logo: { secure_url: String, public_id: String },
  coverPic: { secure_url: String, public_id: String },
  HRs: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  bannedAt: { type: Date },
  deletedAt: { type: Date },
  legalAttachment: { secure_url: String, public_id: String },
  approvedByAdmin: { type: Boolean, default: false }
}, { timestamps: true });

companySchema.virtual('jobs', {
  ref: 'Job',
  localField: '_id',
  foreignField: 'companyId'
});

// cascade: when company deleted -> mark jobs closed
companySchema.post('findOneAndDelete', async function(doc) {
  if (!doc) return;
  const Job = mongoose.model('Job');
  await Job.updateMany({ companyId: doc._id }, { closed: true });
});

export default mongoose.model('Company', companySchema);
