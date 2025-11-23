import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { encryptMobile, decryptMobile } from '../utils/crypto';

const otpSchema = new Schema({
  code: { type: String, required: true },
  type: { type: String, enum: ['confirmEmail','forgetPassword'], required: true },
  expiresIn: { type: Date, required: true }
}, { _id: false });

const userSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  provider: { type: String, enum: ['google','system'], default: 'system' },
  gender: { type: String, enum: ['Male','Female'] },
  DOB: { type: Date },
  mobileNumber: { type: String },
  role: { type: String, enum: ['User','Admin','HR','CompanyOwner'], default: 'User' },
  isConfirmed: { type: Boolean, default: false },
  deletedAt: { type: Date },
  bannedAt: { type: Date },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  changeCredentialTime: { type: Date },
  profilePic: { secure_url: String, public_id: String },
  coverPic: { secure_url: String, public_id: String },
  OTP: [otpSchema],
  companyProfile: { type: Schema.Types.ObjectId, ref: 'Company' }
}, { timestamps: true });

userSchema.virtual('username').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.pre('save', async function(next) {
  const user: any = this;
  if (user.isModified('password')) {
    const salt = await bcrypt.genSalt(parseInt(process.env.SALT_ROUNDS || '10'));
    user.password = await bcrypt.hash(user.password, salt);
    user.changeCredentialTime = new Date();
  }
  if (user.isModified('mobileNumber') && user.mobileNumber) {
    user.mobileNumber = encryptMobile(user.mobileNumber);
  }
  next();
});

// helper to compare password
userSchema.methods.comparePassword = function(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.getDecryptedMobile = function() {
  if (!this.mobileNumber) return null;
  return decryptMobile(this.mobileNumber);
};

// cascade delete example: when user deleted -> if company owned, mark company deleted
userSchema.post('findOneAndDelete', async function(doc) {
  if (!doc) return;
  const user = doc as any;
  const Company = mongoose.model('Company');
  if (user.companyProfile) {
    await Company.findByIdAndUpdate(user.companyProfile, { deletedAt: new Date() });
  }
});

const User = mongoose.model('User', userSchema);
export default User;
