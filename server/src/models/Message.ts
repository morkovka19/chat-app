import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  room: String,
  username: String,
  message: String,
  createdAt: Date
});

export const Message = mongoose.model('Message', messageSchema);
