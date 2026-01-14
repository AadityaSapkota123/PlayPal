import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Save, Loader2, Home, ArrowLeft, Shield, Camera, LayoutDashboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { getMe, updateProfile } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export function ProfilePage({ user: propUser, onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    profile: {
      phone_number: '',
      turf_name: '',
    }
  });

  useEffect(() => {
    if (propUser) {
      setUser(propUser);
      setFormData({
        first_name: propUser.first_name || '',
        last_name: propUser.last_name || '',
        email: propUser.email || '',
        profile: {
          phone_number: propUser.profile?.phone_number || '',
          turf_name: propUser.profile?.turf_name || '',
        }
      });
      setLoading(false);
    } else {
      fetchProfile();
    }
  }, [propUser]);

  const fetchProfile = async () => {
    try {
      const data = await getMe();
      setUser(data);
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        profile: {
          phone_number: data.profile?.phone_number || '',
          turf_name: data.profile?.turf_name || '',
        }
      });
    } catch (err) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('profile.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const saveToast = toast.loading('Syncing profile updates...');
    try {
      await updateProfile(formData);
      toast.success('Identity profile updated!', { id: saveToast });
      fetchProfile();
    } catch (err) {
      toast.error(err.message || 'Sync failed', { id: saveToast });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Accessing Profile Data...</p>
      </div>
    );
  }

  const roleColors = {
    player: 'bg-blue-500/10 text-blue-500',
    host: 'bg-brand-500/10 text-brand-500',
    turf_owner: 'bg-purple-500/10 text-purple-500'
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-5xl mx-auto px-6 pt-32">
        {/* Navigation Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-12 animate-fade-in">
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              className="rounded-xl border-dark-border bg-dark-card/50 hover:border-brand-500/50"
            >
              <Home className="w-4 h-4 mr-2" /> Arena Home
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate(-1)}
              className="rounded-xl border-dark-border bg-dark-card/50 hover:border-brand-500/50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge className={`${roleColors[user?.profile?.role] || 'bg-white/5'} border-none px-4 py-1.5 font-bold uppercase tracking-widest text-[10px]`}>
              {user?.profile?.role?.replace('_', ' ')} Account
            </Badge>
            <div className="w-10 h-10 rounded-xl bg-dark-card border border-dark-border flex items-center justify-center">
              <Shield className="w-5 h-5 text-brand-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column - Visual Profile */}
          <div className="space-y-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <Card className="overflow-hidden border-brand-500/20">
              <div className="h-24 bg-gradient-to-r from-brand-500 to-brand-accent opacity-20" />
              <CardContent className="pt-0 px-8 pb-8 flex flex-col items-center">
                <div className="relative -mt-12 mb-6">
                  <div className="w-28 h-28 rounded-[2.5rem] bg-dark-bg border-4 border-dark-card p-1 shadow-glass">
                    <div className="w-full h-full rounded-[2.2rem] bg-brand-500 flex items-center justify-center text-white text-4xl font-bold">
                      {user?.username?.[0]?.toUpperCase()}
                    </div>
                  </div>
                  <button className="absolute bottom-0 right-0 w-10 h-10 bg-dark-card border border-dark-border rounded-2xl flex items-center justify-center text-dark-muted hover:text-brand-500 transition-colors shadow-lg">
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-1">{user?.first_name} {user?.last_name}</h3>
                <p className="text-dark-muted font-medium mb-8">@{user?.username}</p>
                
                <div className="w-full space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start rounded-xl border-dark-border bg-white/5 h-12"
                    onClick={() => {
                      const role = user?.profile?.role;
                      if (role === 'turf_owner') navigate('/dashboard/turf');
                      else if (role === 'host') navigate('/dashboard/host');
                      else navigate('/dashboard/player');
                    }}
                  >
                    <LayoutDashboard className="w-4 h-4 mr-3 text-brand-500" /> Control Panel
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="bg-brand-500/5 border border-brand-500/20 p-6 rounded-3xl">
              <h4 className="text-xs font-bold text-brand-500 uppercase tracking-widest mb-4">Security Protocol</h4>
              <p className="text-sm text-dark-muted leading-relaxed">
                Your profile data is encrypted and secure. Changes to core credentials may require email verification.
              </p>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="lg:col-span-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <form onSubmit={handleSubmit} className="space-y-8">
              <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border">
                <CardHeader className="border-b border-dark-border pb-6">
                  <CardTitle className="text-xl">Identity Details</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label htmlFor="first_name" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">First Name</Label>
                      <Input
                        id="first_name"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleInputChange}
                        className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last_name" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Last Name</Label>
                      <Input
                        id="last_name"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Communication Link (Email)</Label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {user?.profile?.role === 'turf_owner' && (
                <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border">
                  <CardHeader className="border-b border-dark-border pb-6">
                    <CardTitle className="text-xl">Venue Protocol</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label htmlFor="turf_name" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Turf Designation</Label>
                      <div className="relative group">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                        <Input
                          id="turf_name"
                          name="profile.turf_name"
                          value={formData.profile.turf_name}
                          onChange={handleInputChange}
                          className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone_number" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Secure Hotline</Label>
                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                        <Input
                          id="phone_number"
                          name="profile.phone_number"
                          value={formData.profile.phone_number}
                          onChange={handleInputChange}
                          className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  className="h-16 px-12 rounded-2xl text-lg shadow-neon group" 
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                      Uploading Identity...
                    </>
                  ) : (
                    <>
                      <Save className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
                      Save Identity Profile
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
