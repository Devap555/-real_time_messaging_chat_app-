import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Backend base URL
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

  // Check logged in user on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        console.log('AuthContext: Access token retrieved from localStorage:', token);
        if (!token) return setLoading(false);

        const res = await axios.get(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(res.data.user);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkUser();
  }, []);

  // LOGIN
  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      console.log('AuthContext: Login successful, accessToken set:', res.data.accessToken);
      console.log('AuthContext: Login successful, refreshToken set:', res.data.refreshToken);
      setUser(res.data.user);
      toast.success('Login Successful!', { position: 'top-right' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login Failed!', { position: 'top-right' });
      throw err;
    }
  };

  // REGISTER
  const register = async ({ username, email, password }) => {   
    try {
      const res = await axios.post(`${API_BASE}/auth/register`, { username, email, password });
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      console.log('AuthContext: Registration successful, accessToken set:', res.data.accessToken);
      console.log('AuthContext: Registration successful, refreshToken set:', res.data.refreshToken);
      setUser(res.data.user);
      toast.success('Registration Successful!', { position: 'top-right' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration Failed!', { position: 'top-right' });
      throw err;
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    toast.info('Logged out!', { position: 'top-right' });
  };

  // GOOGLE SIGN-IN
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const res = await fetch(`${API_BASE}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          name: user.displayName,
          googleId: user.uid,
          token: user.accessToken,
        }),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem('accessToken', data.accessToken); // Changed from data.token to data.accessToken
        console.log('AuthContext: Google Sign-In successful, accessToken set:', data.accessToken);
        setUser(data.user);
        toast.success("Google Sign-In Successful!");
      } else {
        toast.error(data.message || "Authentication failed."); // Use data.message for more specific errors
      }
    } catch (error) {
      console.error(error);
      // Check if the error is due to popup closed by user or popup blocked
      if (error.code === 'auth/popup-closed-by-user') {
        toast.info('Google Sign-In cancelled by user.');
      } else if (error.code === 'auth/popup-blocked') {
        toast.error('Google Sign-In failed: Pop-up blocked. Please allow pop-ups for this site.');
      } else if (error.code === 'auth/cancelled-popup-request') {
        toast.info('Google Sign-In cancelled (another pop-up was open).');
      } else if (error.code === 'auth/network-request-failed') {
        toast.error('Google Sign-In failed: Network error. Please check your internet connection.');
      } else {
        toast.error("Google Sign-In failed.");
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
