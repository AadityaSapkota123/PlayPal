import { useState, useEffect } from 'react';
import { Trophy, Calendar, MapPin, Users, Plus, Search, Filter, ArrowRight, Loader2, Gamepad2, TrendingUp } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { getTournaments } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export function TournamentListPage({ user, onLogout }) {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTournaments();
  }, []);

  const fetchTournaments = async () => {
    try {
      const data = await getTournaments();
      setTournaments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load tournaments');
    } finally {
      setLoading(false);
    }
  };

  const filteredTournaments = tournaments.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.sport.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isHost = user?.profile?.role === 'host';

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-6 pt-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <Badge className="mb-4 bg-brand-500/10 text-brand-500 border-brand-500/20 px-3 py-1">
              Competitive Play
            </Badge>
            <h1 className="text-4xl font-bold mb-2">Pro <span className="text-brand-500">Tournaments</span></h1>
            <p className="text-dark-muted font-medium">Compete for glory and epic prizes in local events</p>
          </div>
          {isHost && (
            <Button 
              onClick={() => navigate('/tournaments/create')}
              className="rounded-xl h-12 px-6 flex items-center gap-2 shadow-neon"
            >
              <Plus className="w-5 h-5" /> Host Tournament
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-dark-card border border-dark-border p-4 rounded-2xl mb-12 flex flex-wrap gap-4 items-center animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex-1 min-w-[300px] relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted group-focus-within:text-brand-500 transition-colors" />
            <Input 
              placeholder="Search by name, sport or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-dark-bg/50 border-dark-border focus:border-brand-500/50"
            />
          </div>
          <Button variant="outline" className="rounded-xl border-dark-border h-12 hover:border-brand-500/50">
            <Filter className="w-4 h-4 mr-2" /> All Events
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
            <p className="text-dark-muted font-medium tracking-widest uppercase text-xs">Scanning the Circuit...</p>
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="text-center py-20 bg-dark-card/30 rounded-[2.5rem] border border-dashed border-dark-border animate-fade-in">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-10 h-10 text-dark-muted" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No tournaments found</h3>
            <p className="text-dark-muted mb-8 max-w-sm mx-auto">The circuit is quiet for now. Try adjusting your filters or check back later!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {filteredTournaments.map((tournament) => (
              <Card 
                key={tournament.id} 
                className="group border-dark-border hover:border-brand-500/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col"
                onClick={() => navigate(`/tournaments/${tournament.id}`)}
              >
                {/* Visual Header */}
                <div className="relative h-48 overflow-hidden bg-dark-bg">
                  <img 
                    src={tournament.image || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1000'} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-60" 
                    alt={tournament.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-dark-card/40 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-brand-500 text-white border-none shadow-neon px-3 py-1 font-bold">
                      {tournament.sport}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-brand-500 transition-colors leading-tight">
                        {tournament.name}
                      </h3>
                      <p className="text-xs text-dark-muted flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-brand-500" /> {tournament.location}
                      </p>
                    </div>
                  </div>
                </div>

                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-dark-bg/50 p-3 rounded-xl border border-dark-border">
                      <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-1">Prize Pool</p>
                      <p className="text-sm font-bold text-brand-500">NPR {tournament.prize_pool || 'TBA'}</p>
                    </div>
                    <div className="bg-dark-bg/50 p-3 rounded-xl border border-dark-border">
                      <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-1">Entry Fee</p>
                      <p className="text-sm font-bold text-white">NPR {Math.floor(tournament.registration_fee)}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-8 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-dark-muted font-medium">
                        <Users className="w-4 h-4 mr-2 text-brand-500" />
                        Registration
                      </div>
                      <span className="text-white font-bold">
                        {tournament.enrolled_teams_count} / {tournament.max_teams} Teams
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
                      <div 
                        className="h-full bg-gradient-to-r from-brand-500 to-brand-accent transition-all duration-500"
                        style={{ width: `${(tournament.enrolled_teams_count / tournament.max_teams) * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center text-dark-muted text-sm font-medium">
                      <Calendar className="w-4 h-4 mr-2 text-brand-500" />
                      {new Date(tournament.start_date).toLocaleDateString([], { month: 'short', day: 'numeric' })} - {new Date(tournament.end_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-dark-border flex justify-between items-center mt-auto">
                    <div className="flex flex-col gap-1.5">
                      <Badge variant={
                        tournament.status === 'registration_open' ? 'success' : 
                        tournament.status === 'in_progress' ? 'default' : 'outline'
                      } className="w-fit uppercase text-[9px] tracking-widest border-none px-2 py-0.5">
                        {tournament.status.replace('_', ' ')}
                      </Badge>
                      
                      {!tournament.is_approved && (
                        <Badge variant="danger" className="w-fit uppercase text-[9px] tracking-widest border-none px-2 py-0.5">
                          Awaiting Approval
                        </Badge>
                      )}
                      
                      {tournament.user_enrollment && (
                        <Badge variant={
                          tournament.user_enrollment.status === 'approved' ? 'success' : 
                          tournament.user_enrollment.status === 'rejected' ? 'danger' : 'default'
                        } className="w-fit uppercase text-[9px] tracking-widest border-none px-2 py-0.5">
                          {tournament.user_enrollment.status === 'pending' ? 'Enrollment Pending' : `Enrollment ${tournament.user_enrollment.status}`}
                        </Badge>
                      )}
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/tournaments/${tournament.id}`);
                      }}
                      className="text-brand-500 hover:bg-brand-500/10 group/btn"
                    >
                      Enter Arena <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentListPage;
