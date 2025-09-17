import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import { User } from './src/models/User';
import { Message } from './src/models/Message';

mongoose.connect('mongodb://localhost:27017/chat_app')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const app = express();
const PORT = 4000;
const CHAT_BOT = 'ChatBot';
const allUsers: Array<{ id: string, username: string, room: string }> = [];
let chatRoom = '';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ['http://localhost:3000', 'http://192.168.1.15:3000/'],
        methods: ['GET', 'POST'],
    },
});

io.on('connection', (socket) => {

    socket.on('join_room', async (data) => {
        const { username, room } = data;
        socket.join(room);
        const newUser = new User({
            socketId: socket.id,
            username,
            room,
            joinedAt: new Date()
        });
        await newUser.save();

        const __createdtime__ = Date.now();
        socket.to(room).emit('receive_message', {
            message: `${username} has joined the chat room`,
            username: CHAT_BOT,
            __createdtime__
        });

        const roomMessages = await Message.find({ room })
            .sort({ createdAt: 1 })
            .limit(100);
        socket.emit('message_history', roomMessages);

        socket.emit('receive_message', {
            message: `Welcome ${username}`,
            username: CHAT_BOT,
            __createdtime__,
        });

        chatRoom = room;
        let chatRoomUsers;
        allUsers.push({ id: socket.id, username, room });
        chatRoomUsers = allUsers.filter((user) => user.room === room);
        socket.to(room).emit('chatroom_users', chatRoomUsers);
        socket.emit('chatroom_users', chatRoomUsers);

        socket.on('new_message', (data: { message: string, username: string, __createdtime__: number }) => {
            socket.to(room).emit('receive_message', {
                message: data.message,
                username: data.username,
                __createdtime__
            });

            socket.emit('receive_message', {
                message: data.message,
                username: data.username,
                __createdtime__
            });
        });

        socket.on('disconnect', async () => {
            const user = await User.findOneAndDelete({ socketId: socket.id });
            if (user) {
                const { username, room } = user;
                const chatRoomUsers = await User.find({ room });
                io.to(chatRoom).emit('chatroom_users', chatRoomUsers);

                io.to(chatRoom).emit('receive_message', {
                    message: `${username} has left the chat`,
                    username: CHAT_BOT,
                    __createdtime__: Date.now()
                });
            }
        });

    });
});




server.listen(PORT, () => 'server is running on port 4000')
