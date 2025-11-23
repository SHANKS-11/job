import mongoose, { Schema } from 'mongoose';
const jobSchema = new Schema({
  jobTitle: { type: String, required: true },
  jobLocation: { type: String, enum: ['onsite','remotely','hybrid'], default: 'onsite' },
  workingTime: { type: String, enum: ['part-time','full-time'], default: 'full-time' },
  seniorityLevel: { type: String },
  jobDescription: { type: String },
  technicalSkills: [String],
  softSkills: [String],
  addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  closed: { type: Boolean, default: false },
  companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true }
}, { timestamps: true });

jobSchema.virtual('applications', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'jobId'
});

// cascade: when job removed -> delete applications
jobSchema.post('findOneAndDelete', async function(doc) {
  if (!doc) return;
  const Application = mongoose.model('Application');
  await Application.deleteMany({ jobId: doc._id });
});

export default mongoose.model('Job', jobSchema);
