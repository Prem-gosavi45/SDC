import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, ShieldCheck, Users, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  loginType?: 'ADMIN' | 'MEMBER';
}

export const Login: React.FC<LoginProps> = ({ loginType = 'MEMBER' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);

      if (!user) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      // ========= Pending User =========
      if (user.status?.toLowerCase() === "pending") {
        setError("Admin approval required.");
        setLoading(false);
        return;
      }

      // ========= Role Check =========
      if (loginType === "ADMIN" && user.role?.toLowerCase() !== "admin") {
        logout();
        setError("Access Denied: You are not an Admin.");
        setLoading(false);
        return;
      }

      // ========= Navigation =========
      if (user.role.toUpperCase() === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 relative">

        <Link to="/" className="absolute top-8 left-8 text-slate-400 hover:text-slate-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <div className="flex justify-center mb-6">
          <div className={`p-3 rounded-full ${loginType === 'ADMIN' ? 'bg-blue-100' : 'bg-emerald-100'}`}>
            {loginType === 'ADMIN' ? (
              <ShieldCheck className="w-8 h-8 text-blue-600" />
            ) : (
              <Users className="w-8 h-8 text-emerald-600" />
            )}
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
          {loginType === 'ADMIN' ? 'Admin Portal' : 'Member Login'}
        </h2>
        <p className="text-center text-slate-500 mb-8">
          {loginType === 'ADMIN'
            ? 'Secure access for club administrators'
            : 'Access your tasks and attendance'}
        </p>

        <form onSubmit={handleLogin} className="space-y-6">

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="••••••••"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-100 flex">
              ⚠️ {error}
            </p>
          )}

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-2 rounded-lg font-medium transition-colors ${loginType === 'ADMIN'
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>

        </form>

        {loginType === 'MEMBER' && (
          <div className="pt-4 text-center">
            <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700 flex items-center justify-center">
              Don't have an account? Create one <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};