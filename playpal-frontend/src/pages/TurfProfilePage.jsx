import React, { useState, useEffect } from 'react';
import { MapPin, Info, DollarSign, Save, Loader2, Image as ImageIcon, ChevronLeft, Shield, Store } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Navbar } from '../components/Navbar';
import { getTurfProfile, updateTurfProfile } from '../lib/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function TurfProfilePage({ user, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    price_per_hour: 0,
    is_active: true
  });

  useEffect(() => {
    fetchTurf();
  }, []);

  const fetchTurf = async () => {
    try {
      const data = await getTurfProfile();
      setFormData({
        name: data.name || '',
        location: data.location || '',
        description: data.description || '',
        price_per_hour: data.price_per_hour || 0,
        is_active: data.is_active ?? true
      });
    } catch (err) {
      toast.error('No turf record found. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const saveToast = toast.loading('Syncing venue protocols...');
    try {
      await updateTurfProfile(formData);
      toast.success('Venue settings updated successfully!', { id: saveToast });
    } catch (err) {
      toast.error(err.message || 'Update failed', { id: saveToast });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Accessing Venue Core...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-6 pt-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <button 
              onClick={() => navigate('/dashboard/turf')} 
              className="flex items-center text-dark-muted hover:text-brand-500 text-xs font-bold uppercase tracking-widest mb-6 transition-colors group"
            >
              <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Return to Hub
            </button>
            <Badge className="mb-4 bg-brand-500/10 text-brand-500 border-brand-500/20 px-3 py-1">
              Venue Control
            </Badge>
            <h1 className="text-4xl font-bold mb-2">Venue <span className="text-brand-500">Settings</span></h1>
            <p className="text-dark-muted font-medium">Configure your arena's public profile and operations</p>
          </div>
          <div className="hidden md:flex items-center gap-3 bg-dark-card border border-dark-border px-4 py-2 rounded-2xl">
            <Shield className="w-5 h-5 text-brand-500" />
            <span className="text-xs font-bold text-dark-muted uppercase tracking-wider">Owner Secure Mode</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {/* Details Section */}
          <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-brand-500 to-brand-accent" />
            <CardHeader className="border-b border-dark-border pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <Store className="w-6 h-6 text-brand-500" /> Identity Protocols
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Arena Designation</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Duwal Futsal Arena"
                  required
                  className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Geographic Coordinates</Label>
                <div className="relative group">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                  <Input
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                    placeholder="e.g. Pepsicola Townplanning, Kathmandu"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Venue Briefing</Label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full min-h-[120px] rounded-xl border border-dark-border bg-dark-bg/50 p-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all placeholder:text-dark-muted"
                  placeholder="Tell users about your turf, amenities, rules..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Availability */}
          <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500 to-brand-500" />
            <CardHeader className="border-b border-dark-border pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <DollarSign className="w-6 h-6 text-brand-500" /> Economic Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <Label htmlFor="price_per_hour" className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Hourly Credit Rate (NPR)</Label>
                  <div className="relative group">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                    <Input
                      id="price_per_hour"
                      name="price_per_hour"
                      type="number"
                      value={formData.price_per_hour}
                      onChange={handleInputChange}
                      className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-center">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-dark-border hover:border-brand-500/30 transition-all cursor-pointer group" onClick={() => handleInputChange({ target: { name: 'is_active', type: 'checkbox', checked: !formData.is_active }})}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${formData.is_active ? 'bg-brand-500/20 text-brand-500 shadow-neon' : 'bg-red-500/10 text-red-500'}`}>
                      <Info className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white uppercase tracking-wider">Operational Status</p>
                      <p className="text-xs text-dark-muted">{formData.is_active ? 'Arena is live and accepting bookings' : 'Arena is currently offline'}</p>
                    </div>
                    <input
                      id="is_active"
                      name="is_active"
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                      className="w-6 h-6 rounded-lg border-dark-border bg-dark-bg text-brand-500 focus:ring-brand-500/50 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              className="h-16 px-10 rounded-2xl shadow-neon text-lg group" 
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="w-6 h-6 mr-3 animate-spin" />
              ) : (
                <Save className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
              )}
              Initialize Update Protocol
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

