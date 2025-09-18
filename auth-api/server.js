import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import Chat from './models/chat.js';

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Body parser
app.use(express.json());

app.use((req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
});

// ✅ Enable CORS
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173', // frontend URL
    credentials: true // agar cookies/token bhejni ho
}));

// Default route for homepage

app.get('/', (req, res) => {
    res.send('Server is working fine ✅');
});

// Auth routes
app.use('/api/auth', authRoutes);
app.use('/api', chatRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

const connectedUsers = {}; // Stores userId: socket.id

io.on('connection', (socket) => {
    console.log('a user connected', socket.id);

    const emitOnlineUsers = () => {
        io.emit('onlineUsers', Object.keys(connectedUsers));
    };

    socket.on('join', (userId) => {
        socket.join(userId);
        connectedUsers[userId] = socket.id;
        console.log(`User ${userId} joined room ${userId}. Online users: ${Object.keys(connectedUsers).length}`);
        emitOnlineUsers();
    });

    socket.on('send_message', async ({ sender, receiver, message }) => {
        console.log(`Message from ${sender} to ${receiver}: ${message}`);
        const newMessage = new Chat({ sender, receiver, message });
        await newMessage.save();

        io.to(receiver).emit('receive_message', newMessage);
        io.to(sender).emit('receive_message', newMessage); // Also send to sender to update their chat window
    });

    socket.on('disconnect', () => {
        console.log('user disconnected', socket.id);
        for (const userId in connectedUsers) {
            if (connectedUsers[userId] === socket.id) {
                delete connectedUsers[userId];
                break;
            }
        }
        console.log(`User disconnected. Online users: ${Object.keys(connectedUsers).length}`);
        emitOnlineUsers();
    });
});

// Start server
const PORT = process.env.PORT || 5000;

function startServer(port) {
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying ${parseInt(port) + 1}...`);
      startServer(parseInt(port) + 1); // Try the next port
    } else {
      console.error('Server startup error:', err);
    }
  });
}

startServer(PORT);
