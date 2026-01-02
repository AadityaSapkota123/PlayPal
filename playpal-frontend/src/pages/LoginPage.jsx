import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Trophy } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { loginWithEmail, getMe } from '../lib/api';

export function LoginPage({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const loginToast = toast.loading('Authenticating...');
    try {
      await loginWithEmail(email, password);
      const userData = await getMe();
      toast.success(`Welcome back, ${userData.first_name || userData.username}!`, { id: loginToast });
      if (onLoginSuccess) {
        onLoginSuccess(userData);
      }
    } catch (err) {
      toast.error(err.message || 'Login failed', { id: loginToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-dark-card border border-dark-border p-10 rounded-2xl shadow-xl">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Trophy className="w-8 h-8 text-brand-500" />
            <span className="text-2xl font-bold text-white font-display">PlayPal</span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-dark-muted font-medium">Login to continue your journey</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-dark-text ml-1">Email Address</Label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
              <Input 
                id="email" 
                type="email" 
                placeholder="john@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50" 
                required 
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <Label htmlFor="password">Password</Label>
              <Link to="/forgot-password" size="sm" className="text-sm text-brand-500 hover:text-brand-600 transition-colors font-semibold">Forgot?</Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
              <Input 
                id="password" 
                type={showPassword ? 'text' : 'password'} 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="pl-12 pr-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50" 
                required 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-muted hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full h-14 text-lg" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-8 text-center border-t border-dark-border pt-6">
          <p className="text-dark-muted font-medium">
            Don't have an account? {' '}
            <Link to="/signup" className="text-brand-500 hover:text-brand-600 font-bold underline transition-all">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
