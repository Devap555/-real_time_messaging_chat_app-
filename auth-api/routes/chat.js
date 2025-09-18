import express from 'express';
import { getAllUsers, getChatMessages } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', protect, getAllUsers);
router.get('/chat/:contactId', protect, getChatMessages);

export default router;
