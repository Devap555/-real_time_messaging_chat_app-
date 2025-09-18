import User from '../models/User.js';
import Chat from '../models/chat.js';

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.user._id } }).select('-password');
        res.status(200).json(users);
    } catch (error) {
        console.error('Get All Users Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getChatMessages = async (req, res) => {
    try {
        const { contactId } = req.params;
        const userId = req.user._id;

        const messages = await Chat.find({
            $or: [
                { sender: userId, receiver: contactId },
                { sender: contactId, receiver: userId },
            ],
        }).sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (error) {
        console.error('Get Chat Messages Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
