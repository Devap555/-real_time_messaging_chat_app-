import express from 'express';
import { registerUser, loginUser, refreshTokenHandler, logoutUser, googleAuth, getUsers } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/refresh', refreshTokenHandler);
router.post('/logout', logoutUser);
router.post('/google', googleAuth);
router.get('/users', protect, getUsers);

router.get('/me', protect, (req, res) => {
    res.status(200).json({ user: req.user });
});

export default router;
