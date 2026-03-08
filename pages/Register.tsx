import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus, ArrowLeft, Mail, Phone, Briefcase, Lock,
  User as UserIcon, CheckCircle, Eye, EyeOff
} from 'lucide-react';
import { AuthProvider as ProviderType } from '../types';

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const providerParam = searchParams.get('provider') as ProviderType | null;

  const { register, getSocialProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'FORM' | 'SUCCESS'>('FORM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    password: '',
    confirmPassword: '',
    provider: 'LOCAL' as ProviderType,
    avatar: ''
  });

  // Pre-fill OAuth data
  useEffect(() => {
    if (providerParam) {
      setLoading(true);
      getSocialProfile(providerParam)
        .then(profile => {
          if (profile) {
            setFormData(prev => ({
              ...prev,
              name: profile.name,
              email: profile.email,
              avatar: profile.avatar,
              provider: providerParam
            }));
          }
        })
        .finally(() => setLoading(false));
    }
  }, [providerParam, getSocialProfile]);


  // Input Handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };


  // ================= HANDLE SUBMIT =====================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Required validation
    if (!formData.name || !formData.email || !formData.phone || !formData.position) {
      setError('Please fill in all required fields.');
      return;
    }

    // Password checks
    if (formData.provider === 'LOCAL') {
      if (!formData.password) {
        setError('Password is required.');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);

    try {
      const uid = Date.now().toString(); // MUST for backend sheet

      // Google Sheets API CALL
      await register({
        id: uid,        // Use id instead of uid
        uid: uid,       // Also send uid for Sheet
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        position: formData.position,
        password: formData.provider === "LOCAL" ? formData.password : "",
        provider: formData.provider,
        avatar: formData.avatar || "",
      });

      // Show success screen
      setStep('SUCCESS');

    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };


  // ================= SUCCESS SCREEN =====================
  if (step === 'SUCCESS') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">

          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-4">Registration Successful!</h2>

          <p className="text-slate-600 mb-8">
            Your account is <span className="font-bold text-amber-600">Pending Approval</span>.
            Please wait for Admin to approve your account.
          </p>

          <button
            onClick={() => navigate('/login/member')}
            className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg"
          >
            Return to Login
          </button>

        </div>
      </div>
    );
  }


  // ================= FORM UI =====================
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-xl shadow-lg p-8 relative">

        <Link to="/login/member"
          className="absolute top-8 left-8 text-slate-400 hover:text-slate-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <div className="flex justify-center mb-6">
          <div className="p-3 rounded-full bg-indigo-100">
            <UserPlus className="w-8 h-8 text-indigo-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
          {formData.provider === 'LOCAL' ? 'Create Account' : 'Complete Profile'}
        </h2>

        <p className="text-center text-slate-500 mb-8">
          {formData.provider === 'LOCAL'
            ? "Join Solution Developer's Club"
            : `Continue with ${formData.provider}`}
        </p>


        {/* ERROR UI */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg flex">
            <span className="mr-2">⚠️</span>{error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Name + Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  readOnly={formData.provider !== 'LOCAL'}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg ${formData.provider !== 'LOCAL' ? 'bg-slate-100' : ''
                    }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  readOnly={formData.provider !== 'LOCAL'}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg ${formData.provider !== 'LOCAL' ? 'bg-slate-100' : ''
                    }`}
                />
              </div>
            </div>

          </div>


          {/* Phone + Position */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg"
                  placeholder="9876543210"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Position</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                <input
                  type="text"
                  name="position"
                  required
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="Frontend Developer"
                  className="w-full pl-10 pr-4 py-2 border rounded-lg"
                />
              </div>
            </div>

          </div>


          {/* Password fields only for LOCAL */}
          {formData.provider === 'LOCAL' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-10 py-2 border rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 py-2 border rounded-lg"
                  />
                </div>
              </div>

            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-bold shadow-md disabled:opacity-70"
          >
            {loading ? 'Processing...' : 'Complete Registration'}
          </button>

        </form>
      </div>
    </div>
  );
};