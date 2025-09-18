import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register, signInWithGoogle, user } = useAuth(); // Destructure signInWithGoogle and user from useAuth
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register({ username, email, password });
      // No toast.success here, AuthContext will handle it
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      // AuthContext will handle error toast
    }
  };

  // ✅ Google Register/Login handler
  const handleGoogleRegister = async () => {
    try {
      await signInWithGoogle(); // Call signInWithGoogle directly
      // No toast.success here, AuthContext will handle it
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      // AuthContext will handle error toast
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-50 to-blue-100">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-blue-600 text-center mb-6">Register</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-3 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 text-black rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Register
          </button>
        </form>

        {/* ✅ Google Register Button */}
        <button
          onClick={handleGoogleRegister}
          className="w-full mt-4 flex items-center justify-center gap-2 border p-3 text-white rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FcGoogle size={20} /> Register with Google
        </button>

        <p className="mt-4 text-center text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-medium">
            Login
          </Link>
        </p>
        {user && <p className="mt-2 text-center text-gray-600">Logged in as: {user.email} (ID: {user.id})</p>} 
      </div>
      <ToastContainer />
    </div>
  );
}
