import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    const handleOAuth = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token'); // backend sends JWT token in query
        if (token) {
          // ✅ Fetch user info using token from existing API
          const res = await axios.get(`${import.meta.env.VITE_API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data.user);
          navigate('/dashboard');
        } else {
          navigate('/login');
        }
      } catch (err) {
        console.error(err);
        navigate('/login');
      }
    };

    handleOAuth();
  }, [setUser, navigate]);

  return <div className="text-center mt-20">Authenticating with Google...</div>;
}
