import { useState, useEffect } from 'react';
import { Search, MapPin, Users, Filter, Plus, Calendar, Clock, Trophy, ArrowRight, X, Loader2, Gamepad2, Activity } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { getMatches, joinMatch, leaveMatch, createMatch } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { toast } from 'react-hot-toast';

export function MatchmakingPage({ user, onLogout }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [newMatch, setNewMatch] = useState({
    sport: 'Football',
    skill_level: 'Intermediate',
    location: '',
    match_datetime: '',
    required_players: 10
  });

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const data = await getMatches();
      setMatches(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (matchId) => {
    const joinToast = toast.loading('Joining match...');
    try {
      await joinMatch(matchId);
      toast.success('Successfully joined the match!', { id: joinToast });
      fetchMatches();
    } catch (err) {
      toast.error(err.message || 'Failed to join match', { id: joinToast });
    }
  };

  const handleLeave = async (matchId) => {
    const leaveToast = toast.loading('Leaving match...');
    try {
      await leaveMatch(matchId);
      toast.success('Left the match', { id: leaveToast });
      fetchMatches();
    } catch (err) {
      toast.error(err.message || 'Failed to leave match', { id: leaveToast });
    }
  };

  const handleCreateMatch = async (e) => {
    e.preventDefault();
    setProcessing(true);
    const createToast = toast.loading('Creating match...');
    try {
      await createMatch(newMatch);
      toast.success('Match created successfully!', { id: createToast });
      setShowCreateModal(false);
      setNewMatch({
        sport: 'Football',
        skill_level: 'Intermediate',
        location: '',
        match_datetime: '',
        required_players: 10
      });
      fetchMatches();
    } catch (err) {
      toast.error(err.message || 'Failed to create match', { id: createToast });
    } finally {
      setProcessing(false);
    }
  };

  const filteredMatches = matches.filter(match => 
    match.sport.toLowerCase().includes(searchQuery.toLowerCase()) ||
    match.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-6 pt-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <Badge className="mb-4 bg-brand-500/10 text-brand-500 border-brand-500/20 px-3 py-1">
              Live Matchmaking
            </Badge>
            <h1 className="text-4xl font-bold mb-2">The <span className="text-brand-500">Arena</span></h1>
            <p className="text-dark-muted font-medium">Find open games and join your local squad</p>
          </div>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="rounded-xl h-12 px-6 flex items-center gap-2 shadow-neon"
          >
            <Plus className="w-5 h-5" /> Host a Match
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="bg-dark-card border border-dark-border p-4 rounded-2xl mb-12 flex flex-wrap gap-4 items-center animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex-1 min-w-[300px] relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
            <Input 
              placeholder="Search by sport or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
            />
          </div>
          <Button variant="outline" className="rounded-xl border-dark-border h-12 hover:border-brand-500/50">
            <Filter className="w-4 h-4 mr-2" /> All Sports
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
            <p className="text-dark-muted font-medium tracking-widest uppercase text-xs">Scanning the Arena...</p>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="text-center py-20 bg-dark-card/30 rounded-[2.5rem] border border-dashed border-dark-border animate-fade-in">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Gamepad2 className="w-10 h-10 text-dark-muted" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No active matches found</h3>
            <p className="text-dark-muted mb-8 max-w-sm mx-auto">Be the pioneer! Host a match and invite players to join your game.</p>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="rounded-xl h-12 px-8"
            >
              Start First Match
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {filteredMatches.map((match) => (
              <Card key={match.id} className="group hover:border-brand-500/30 transition-all duration-300">
                <CardContent className="p-0">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-col gap-1">
                        <Badge className="w-fit bg-brand-500/10 text-brand-500 border-none font-bold uppercase tracking-wider text-[10px] px-2 py-0.5">
                          {match.sport}
                        </Badge>
                        <h3 className="text-xl font-bold text-white group-hover:text-brand-500 transition-colors leading-tight">
                          {match.location}
                        </h3>
                      </div>
                      <div className="bg-dark-bg/50 p-2 rounded-xl border border-dark-border text-center min-w-[70px]">
                        <p className="text-xs font-bold text-brand-500">
                          {new Date(match.match_datetime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </p>
                        <p className="text-[10px] font-medium text-dark-muted uppercase">
                          {new Date(match.match_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center text-dark-muted font-medium">
                          <Users className="w-4 h-4 mr-2 text-brand-500" />
                          Availability
                        </div>
                        <span className="text-white font-bold">
                          {match.joined_players_count} / {match.required_players}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
                        <div 
                          className="h-full bg-gradient-to-r from-brand-500 to-brand-accent transition-all duration-500"
                          style={{ width: `${(match.joined_players_count / match.required_players) * 100}%` }}
                        />
                      </div>
                      <div className="flex items-center text-dark-muted text-sm font-medium">
                        <MapPin className="w-4 h-4 mr-2 text-brand-500" />
                        {match.location}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-dark-border">
                      <div className="flex -space-x-3">
                        {match.players.slice(0, 3).map((p, i) => (
                          <div key={i} className="w-9 h-9 rounded-xl bg-dark-bg border-2 border-dark-card flex items-center justify-center text-xs font-bold text-brand-500 shadow-sm overflow-hidden">
                            {p.player_username.substring(0, 2).toUpperCase()}
                          </div>
                        ))}
                        {match.joined_players_count > 3 && (
                          <div className="w-9 h-9 rounded-xl bg-dark-bg border-2 border-dark-card flex items-center justify-center text-xs font-bold text-dark-muted shadow-sm">
                            +{match.joined_players_count - 3}
                          </div>
                        )}
                      </div>
                      
                      {match.is_joined ? (
                        <Button 
                          variant="danger"
                          size="sm"
                          onClick={() => handleLeave(match.id)}
                          className="rounded-xl h-10 px-5"
                        >
                          Leave
                        </Button>
                      ) : (
                        <Button 
                          onClick={() => handleJoin(match.id)}
                          disabled={match.status === 'closed'}
                          size="sm"
                          className={`rounded-xl h-10 px-5 ${match.status === 'closed' ? 'bg-dark-border text-dark-muted' : ''}`}
                        >
                          {match.status === 'closed' ? 'Arena Full' : 'Join Game'}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Match Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-dark-bg/80 backdrop-blur-md flex items-center justify-center z-[100] p-6 animate-fade-in">
            <Card className="max-w-md w-full p-8 shadow-glass relative border-brand-500/20">
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-6 right-6 p-2 text-dark-muted hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="mb-8">
                <div className="w-12 h-12 bg-brand-500/10 rounded-2xl flex items-center justify-center mb-4">
                  <Activity className="w-6 h-6 text-brand-500" />
                </div>
                <h2 className="text-2xl font-bold text-white">Host New Match</h2>
                <p className="text-dark-muted text-sm font-medium">Set the terms and find your players</p>
              </div>

              <form onSubmit={handleCreateMatch} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Select Sport</label>
                  <select 
                    className="w-full h-12 rounded-xl border border-dark-border bg-dark-bg/50 px-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50 appearance-none"
                    value={newMatch.sport}
                    onChange={(e) => setNewMatch({...newMatch, sport: e.target.value})}
                  >
                    <option className="bg-dark-card">Football</option>
                    <option className="bg-dark-card">Basketball</option>
                    <option className="bg-dark-card">Tennis</option>
                    <option className="bg-dark-card">Cricket</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Location / Venue</label>
                  <Input 
                    required
                    value={newMatch.location}
                    onChange={(e) => setNewMatch({...newMatch, location: e.target.value})}
                    placeholder="Enter venue or city area"
                    className="bg-dark-bg/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Date & Time</label>
                    <Input 
                      required
                      type="datetime-local"
                      value={newMatch.match_datetime}
                      onChange={(e) => setNewMatch({...newMatch, match_datetime: e.target.value})}
                      className="bg-dark-bg/50 text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Players Required</label>
                    <Input 
                      required
                      type="number"
                      min="2"
                      value={newMatch.required_players}
                      onChange={(e) => setNewMatch({...newMatch, required_players: parseInt(e.target.value)})}
                      className="bg-dark-bg/50"
                    />
                  </div>
                </div>

                <Button 
                  type="submit"
                  disabled={processing}
                  className="w-full h-14 rounded-xl text-lg mt-4 shadow-neon"
                >
                  {processing ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Preparing Arena...</>
                  ) : (
                    <>Initialize Match <ArrowRight className="w-5 h-5 ml-2" /></>
                  )}
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default MatchmakingPage;
