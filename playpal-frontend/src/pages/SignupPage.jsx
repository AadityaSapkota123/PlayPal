import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, UserPlus, Phone, MapPin, Upload, Loader2, Trophy, User, Users, Store, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { signup, loginWithEmail, getMe } from '../lib/api';

export function SignupPage({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('player');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    turf_name: '',
    turf_registration_image: null
  });

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    toast.success(`Role switched to ${newRole.replace('_', ' ')}`, { icon: '🎯' });
  };

  const handleInputChange = (e) => {
    const { id, value, files } = e.target;
    if (id === 'turf_registration_image') {
      setFormData(prev => ({ ...prev, [id]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirm) {
      return toast.error("Passwords don't match");
    }

    setLoading(true);
    const signupToast = toast.loading('Creating your account...');
    
    try {
      const payload = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) payload.append(key, formData[key]);
      });
      payload.append('role', role);

      await signup(payload);
      toast.success('Account created! Logging you in...', { id: signupToast });
      
      await loginWithEmail(formData.email, formData.password);
      const userData = await getMe();
      if (onLoginSuccess) onLoginSuccess(userData);
    } catch (err) {
      toast.error(err.message || 'Signup failed', { id: signupToast });
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { id: 'player', label: 'Player', icon: User, desc: 'Find games & join teams' },
    { id: 'host', label: 'Host', icon: Users, desc: 'Organize tournaments' },
    { id: 'turf_owner', label: 'Owner', icon: Store, desc: 'List your sports venue' },
  ];

  return (
    <div className="min-h-screen bg-dark-bg py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Trophy className="w-8 h-8 text-brand-500" />
            <span className="text-2xl font-bold text-white font-display">PlayPal</span>
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Create Your Account</h1>
          <p className="text-dark-muted font-medium">Join the premier sports community in Nepal</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Role Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-dark-muted uppercase tracking-widest ml-1">Select Role</h3>
            {roleOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleRoleChange(opt.id)}
                className={`w-full p-4 rounded-xl border transition-all text-left ${
                  role === opt.id 
                    ? 'bg-brand-500 border-brand-500 text-white shadow-lg' 
                    : 'bg-dark-card border-dark-border text-dark-muted hover:border-brand-500/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    role === opt.id ? 'bg-white/20' : 'bg-dark-bg text-brand-500'
                  }`}>
                    <opt.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`font-bold ${role === opt.id ? 'text-white' : 'text-dark-text'}`}>{opt.label}</p>
                    <p className={`text-xs ${role === opt.id ? 'text-white/80' : 'text-dark-muted'}`}>{opt.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Signup Form */}
          <div className="md:col-span-2 bg-dark-card border border-dark-border p-8 rounded-2xl shadow-xl">
            <form onSubmit={handleSignup} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name</Label>
                  <Input id="first_name" placeholder="John" value={formData.first_name} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input id="last_name" placeholder="Doe" value={formData.last_name} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                  <Input id="username" placeholder="johndoe123" className="pl-12" value={formData.username} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                  <Input id="email" type="email" placeholder="john@example.com" className="pl-12" value={formData.email} onChange={handleInputChange} required />
                </div>
              </div>

              {/* Role Specific Fields */}
              {role === 'turf_owner' && (
                <div className="p-6 rounded-2xl bg-brand-500/5 border border-brand-500/20 space-y-6 animate-fade-in">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-500 flex items-center justify-center">
                      <Store className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-brand-500">Business Details</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="turf_name">Turf Name</Label>
                      <Input id="turf_name" placeholder="Grand Arena" value={formData.turf_name} onChange={handleInputChange} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone_number">Contact Number</Label>
                      <Input id="phone_number" placeholder="+977 98..." value={formData.phone_number} onChange={handleInputChange} required />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Registration Document (KYC)</Label>
                    <div className="relative group">
                      <input 
                        type="file" 
                        id="turf_registration_image" 
                        onChange={handleInputChange}
                        className="hidden" 
                        accept="image/*"
                        required 
                      />
                      <label 
                        htmlFor="turf_registration_image"
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-dark-border rounded-2xl cursor-pointer bg-dark-bg/30 hover:bg-brand-500/5 hover:border-brand-500/50 transition-all group"
                      >
                        {formData.turf_registration_image ? (
                          <div className="flex items-center gap-3 text-brand-500 font-bold">
                            <CheckCircle2 className="w-6 h-6" />
                            {formData.turf_registration_image.name}
                          </div>
                        ) : (
                          <>
                            <Upload className="w-8 h-8 text-dark-muted mb-2 group-hover:text-brand-500 transition-colors" />
                            <p className="text-sm text-dark-muted font-medium">Click to upload business license</p>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                    <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="pl-12" value={formData.password} onChange={handleInputChange} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password_confirm">Confirm Password</Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                    <Input id="password_confirm" type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="pl-12" value={formData.password_confirm} onChange={handleInputChange} required />
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full h-14 text-lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Get Started Now
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center border-t border-dark-border pt-6">
              <p className="text-dark-muted font-medium">
                Already have an account? {' '}
                <Link to="/login" className="text-brand-500 hover:text-brand-600 font-bold underline transition-all">Sign In</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
