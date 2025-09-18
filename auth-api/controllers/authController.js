import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// In-memory refresh token storage for development
let refreshTokens = [];

// Token generators
const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRE || "1d" });
};

const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || "7d" });
};

// Register user
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const user = new User({ username, email, password });
        await user.save();

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        refreshTokens.push(refreshToken);

        res.status(201).json({
            user: { id: user._id, username: user.username, email: user.email },
            accessToken,
            refreshToken
        });
    } catch (err) {
        console.error('Register Error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        refreshTokens.push(refreshToken);

        res.status(200).json({
            user: { id: user._id, username: user.username, email: user.email },
            accessToken,
            refreshToken
        });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Refresh token
export const refreshTokenHandler = (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(401).json({ message: 'No token provided' });

    if (!refreshTokens.includes(token)) {
        return res.status(403).json({ message: 'Invalid refresh token' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const accessToken = generateAccessToken(decoded.id);
        res.status(200).json({ accessToken });
    } catch (err) {
        console.error('Refresh Token Error:', err);
        res.status(403).json({ message: 'Token expired or invalid' });
    }
};

// Logout user
export const logoutUser = (req, res) => {
    const { token } = req.body;
    refreshTokens = refreshTokens.filter(t => t !== token);
    res.status(200).json({ message: 'Logged out successfully' });
};

// Google Auth
export const googleAuth = async (req, res) => {
  const { email, name, googleId } = req.body;
  try {
    let user = await User.findOne({ email });

    // Agar user nahi hai, create new
    if (!user) {
      // Safely set username, fallback to email if name is not provided by Google
      const username = name || email.split('@')[0];
      user = new User({ username, email, googleId });
      await user.save();
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    refreshTokens.push(refreshToken);

    res.json({
      success: true,
      user: { id: user._id, username: user.username, email: user.email },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.log(error,"errrrrrrrrrr")
    console.error("Google Auth Error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password'); // Fetch all users, exclude password
    res.status(200).json(users);
  } catch (err) {
    console.error('Get Users Error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};