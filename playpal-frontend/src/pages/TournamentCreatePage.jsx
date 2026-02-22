import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Trophy, Calendar, MapPin, DollarSign, Info, List, Plus, Loader2, ArrowRight, Gamepad2, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Navbar } from '../components/Navbar';
import { createTournament } from '../lib/api';
import { toast } from 'react-hot-toast';

export function TournamentCreatePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sport: 'Football',
    location: '',
    start_date: '',
    end_date: '',
    max_teams: 8,
    registration_fee: 0,
    prize_pool: 0,
    description: '',
    rules: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const createToast = toast.loading('Initializing tournament protocols...');
    try {
      await createTournament(formData);
      toast.success('Tournament arena established!', { id: createToast });
      navigate('/tournaments');
    } catch (err) {
      toast.error(err.message || 'Initialization failed', { id: createToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />
      
      <div className="max-w-4xl mx-auto px-6 pt-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <button 
              onClick={() => navigate(-1)} 
              className="flex items-center text-dark-muted hover:text-brand-500 text-xs font-bold uppercase tracking-widest mb-6 transition-colors group"
            >
              <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Return to Hub
            </button>
            <Badge className="mb-4 bg-brand-500/10 text-brand-500 border-brand-500/20 px-3 py-1">
              Arena Deployment
            </Badge>
            <h1 className="text-4xl font-bold mb-2">Create <span className="text-brand-500">Tournament</span></h1>
            <p className="text-dark-muted font-medium">Establish a new competitive circuit in the arena</p>
          </div>
          <div className="hidden md:flex items-center gap-3 bg-dark-card border border-dark-border px-4 py-2 rounded-2xl">
            <Shield className="w-5 h-5 text-brand-500" />
            <span className="text-xs font-bold text-dark-muted uppercase tracking-wider">Verified Host Mode</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {/* Section 1: Basic Config */}
          <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border">
            <CardHeader className="border-b border-dark-border pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <Gamepad2 className="w-6 h-6 text-brand-500" /> Circuit Identification
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Tournament Designation</label>
                <Input 
                  required
                  placeholder="e.g., NEON FUTSAL CHAMPIONSHIP 2026"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Sporting Protocol</label>
                  <select 
                    className="w-full h-14 rounded-xl border border-dark-border bg-dark-bg/50 px-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50 appearance-none"
                    value={formData.sport}
                    onChange={(e) => setFormData({...formData, sport: e.target.value})}
                  >
                    <option className="bg-dark-card">Football</option>
                    <option className="bg-dark-card">Basketball</option>
                    <option className="bg-dark-card">Tennis</option>
                    <option className="bg-dark-card">Cricket</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Arena Location</label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                    <Input 
                      required
                      className="pl-12 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                      placeholder="Venue or City Center"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Logistics */}
          <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border">
            <CardHeader className="border-b border-dark-border pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <Calendar className="w-6 h-6 text-brand-500" /> Operational Logistics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Deployment Date</label>
                  <Input 
                    required
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Completion Date</label>
                  <Input 
                    required
                    type="date"
                    min={formData.start_date || new Date().toISOString().split('T')[0]}
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                    className="h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Squad Capacity (Min 4)</label>
                  <select 
                    className="w-full h-14 rounded-xl border border-dark-border bg-dark-bg/50 px-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50 appearance-none"
                    value={formData.max_teams}
                    onChange={(e) => setFormData({...formData, max_teams: parseInt(e.target.value)})}
                  >
                    <option value="4" className="bg-dark-card">4 Squads</option>
                    <option value="8" className="bg-dark-card">8 Squads</option>
                    <option value="16" className="bg-dark-card">16 Squads</option>
                    <option value="32" className="bg-dark-card">32 Squads</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Entry Fee</label>
                    <div className="relative group">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                      <Input 
                        required
                        type="number"
                        min="0"
                        className="pl-9 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                        placeholder="0"
                        value={formData.registration_fee}
                        onChange={(e) => setFormData({...formData, registration_fee: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Reward Pool</label>
                    <div className="relative group">
                      <Trophy className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
                      <Input 
                        required
                        type="number"
                        min="0"
                        className="pl-9 h-14 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
                        placeholder="0"
                        value={formData.prize_pool}
                        onChange={(e) => setFormData({...formData, prize_pool: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Directives */}
          <Card className="bg-dark-card/50 backdrop-blur-xl border-dark-border">
            <CardHeader className="border-b border-dark-border pb-6">
              <CardTitle className="text-xl flex items-center gap-3">
                <Info className="w-6 h-6 text-brand-500" /> Operational Directives
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Mission Briefing (Description)</label>
                <textarea 
                  className="w-full h-32 rounded-xl border border-dark-border bg-dark-bg/50 p-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                  placeholder="Outline the objectives and context of this tournament..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Arena Protocols (Rules)</label>
                <textarea 
                  className="w-full h-32 rounded-xl border border-dark-border bg-dark-bg/50 p-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                  placeholder="Define entry requirements, gameplay mechanics, and disciplinary codes..."
                  value={formData.rules}
                  onChange={(e) => setFormData({...formData, rules: e.target.value})}
                />
              </div>
            </CardContent>
          </Card>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-20 rounded-2xl text-xl shadow-neon group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" /> Establishing Protocols...
                </>
              ) : (
                <>
                  Initialize Arena Circuit <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TournamentCreatePage;
