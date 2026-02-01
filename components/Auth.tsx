
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser, registerUser, loginWithGoogleMock } from '../geminiService';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  
  const [isLogin, setIsLogin] = useState(query.get('mode') !== 'signup');
  const [showGuestInput, setShowGuestInput] = useState(false);
  
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [guestName, setGuestName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const mode = query.get('mode');
    setIsLogin(mode !== 'signup');
    setError('');
  }, [location.search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setError('');

    // Basic Validation
    if (!email || !password) {
        setError("Please fill in all required fields.");
        return;
    }
    if (!isLogin && !name) {
        setError("Please enter your name.");
        return;
    }

    setLoading(true);

    try {
      let data;
      if (isLogin) {
        data = await loginUser(email, password);
      } else {
        data = await registerUser(name, email, password);
      }
      
      if (data && data.user) {
         onAuthSuccess(data.user);
         navigate('/');
      } else {
         throw new Error("Invalid response from server.");
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
     if (loading) return;
     setLoading(true);
     setError('');
     try {
         const randomId = Math.floor(Math.random() * 10000);
         const mockEmail = `demo_user_${randomId}@gmail.com`;
         const mockName = `Demo User ${randomId}`;
         
         const data = await loginWithGoogleMock(mockName, mockEmail);
         if (data && data.user) {
            onAuthSuccess(data.user);
            navigate('/');
         }
     } catch (err: any) {
         setError(err.message || 'Google login failed.');
     } finally {
         setLoading(false);
     }
  };

  const handleGuestLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
        setError("Please enter a name.");
        return;
    }
    const guestUser = { id: 'guest', name: guestName, email: 'guest@local', isGuest: true };
    onAuthSuccess(guestUser);
    navigate('/');
  };

  const toggleMode = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(`/auth?mode=${isLogin ? 'signup' : 'login'}`);
    setError('');
  };

  if (showGuestInput) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">
                <h2 className="text-2xl font-bold mb-4 text-center">Guest Access</h2>
                <form onSubmit={handleGuestLogin}>
                    <input 
                        type="text" 
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border rounded-xl mb-4"
                        placeholder="Your Name"
                        autoFocus
                    />
                    <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">
                        Start Exploring
                    </button>
                </form>
                <button onClick={() => setShowGuestInput(false)} className="w-full mt-4 text-slate-400 text-sm">Cancel</button>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
       <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
         <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-slate-900">{isLogin ? 'Welcome Back' : 'Join Graskills'}</h1>
         </div>

         <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                    placeholder="Full Name"
                />
            )}
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="Email Address"
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                placeholder="Password"
            />

            {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center">{error}</div>}

            <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors flex justify-center items-center"
            >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (isLogin ? 'Sign In' : 'Sign Up')}
            </button>
         </form>

         <div className="my-6 border-t border-slate-100 relative">
            <span className="absolute top-[-10px] left-1/2 -translate-x-1/2 bg-white px-2 text-slate-400 text-sm">or</span>
         </div>

         <button 
            onClick={handleGoogleLogin}
            className="w-full py-3 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 mb-3"
         >
             Continue with Google
         </button>
         
         <button 
            onClick={() => setShowGuestInput(true)}
            className="w-full py-2 text-slate-400 text-sm font-bold hover:text-slate-600"
         >
            Skip (Guest Mode)
         </button>

         <div className="mt-6 text-center text-sm">
             <button onClick={toggleMode} className="text-indigo-600 font-bold hover:underline">
                 {isLogin ? 'Need an account? Sign up' : 'Have an account? Sign in'}
             </button>
         </div>
       </div>
    </div>
  );
};

export default Auth;
