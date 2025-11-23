import mongoose, { Schema } from 'mongoose';
const msgSchema = new Schema({ message: String, senderId: Schema.Types.ObjectId }, { _id: false, timestamps: true });
const chatSchema = new Schema({
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [msgSchema]
}, { timestamps: true });
export default mongoose.model('Chat', chatSchema);
