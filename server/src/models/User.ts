import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    socketId: String,
    username: String,
    room: String,
    joinedAt: Date
});

export const User = mongoose.model('User', userSchema);
