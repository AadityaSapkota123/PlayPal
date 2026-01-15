import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Users, Bell, ChevronDown, Filter, User, LogOut, LayoutDashboard, Calendar, Trophy, ArrowRight, Play } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { getTurfs, getTournaments, BASE_URL } from '../lib/api';
import { Navbar } from '../components/Navbar';

export function HomePage({ user, onLogout }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [turfs, setTurfs] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [turfData, tournamentData] = await Promise.all([
        getTurfs(),
        getTournaments()
      ]);
      setTurfs(turfData);
      setTournaments(Array.isArray(tournamentData) ? tournamentData.slice(0, 3) : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTurfs = turfs.filter(
    (turf) =>
      turf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      turf.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text">
      <Navbar user={user} onLogout={onLogout} />

      {/* Hero Section */}
      <section className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Book Your <span className="text-brand-500">Turf</span> and Play Your <span className="text-brand-500 italic">Game</span>
            </h1>
            <p className="text-xl text-dark-muted mb-10">
              A complete platform for sports in Nepal. Find turfs, tournaments, and teammates in one place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="relative w-full sm:w-[450px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-muted" />
                <Input
                  placeholder="Search turfs, sports, or locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-14 bg-dark-card border-dark-border"
                />
              </div>
              <Button 
                size="lg" 
                className="w-full sm:w-auto h-14 px-8"
                onClick={() => document.getElementById('turfs-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Find Turf <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-24 border-t border-dark-border/50 pt-16">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-500">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Instant Booking</h3>
              <p className="text-dark-muted leading-relaxed">
                No more phone calls. Browse available time slots for your favorite turfs and book instantly with a few clicks.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-500">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Competitive Tournaments</h3>
              <p className="text-dark-muted leading-relaxed">
                Join local tournaments or host your own. Our system handles bracket generation and team management automatically.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-500">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Find Your Squad</h3>
              <p className="text-dark-muted leading-relaxed">
                Solo player? No problem. Use our matchmaking system to find teams looking for players or join open matches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tournaments */}
      {tournaments.length > 0 && (
        <section className="py-20 bg-dark-card/30 border-y border-dark-border">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold mb-3">Live Tournaments</h2>
                <p className="text-dark-muted">Join ongoing battles and claim your glory</p>
              </div>
              <Link to="/tournaments">
                <Button variant="ghost" className="text-brand-500">View All <ArrowRight className="ml-2 w-4 h-4" /></Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {tournaments.map((t) => (
                <Card key={t.id} className="group cursor-pointer" onClick={() => navigate(`/tournaments/${t.id}`)}>
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={t.image || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1000'} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                      alt={t.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent" />
                    <Badge className="absolute top-4 left-4 bg-brand-500 text-white">{t.sport}</Badge>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 group-hover:text-brand-500 transition-colors">{t.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-dark-muted">
                      <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {t.enrolled_teams_count}/{t.max_teams} Teams</span>
                      <span className="flex items-center gap-1 text-brand-accent"><Trophy className="w-4 h-4" /> NPR {t.prize_pool}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Turfs */}
      <section id="turfs-section" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-3">Nearby Turfs</h2>
              <p className="text-dark-muted">Discover and book the best sports venues in your city</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-full"><Filter className="w-4 h-4 mr-2" /> Filters</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredTurfs.map((turf) => (
              <Card key={turf.id} className="group h-full flex flex-col cursor-pointer" onClick={() => navigate(`/turf/${turf.id}`)}>
                <div className="relative h-44 overflow-hidden">
                  <img 
                    src={turf.image || 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?q=80&w=1000'} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    alt={turf.name}
                  />
                  <div className="absolute top-3 right-3 bg-dark-bg/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-white/10">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" /> 4.8
                  </div>
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-1 group-hover:text-brand-500 transition-colors">{turf.name}</h3>
                    <p className="text-sm text-dark-muted flex items-center gap-1 mb-4">
                      <MapPin className="w-3 h-3" /> {turf.location}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-dark-border flex items-center justify-between">
                    <div>
                      <p className="text-xs text-dark-muted font-medium uppercase tracking-wider">Per Hour</p>
                      <p className="text-lg font-bold text-brand-500">NPR {turf.price_per_hour}</p>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/turf/${turf.id}`);
                      }}
                      className="rounded-xl border-brand-500/20 text-brand-500 hover:bg-brand-500 hover:text-white"
                    >
                      Book Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-card border-t border-dark-border py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-neon">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold font-display text-white">PlayPal</span>
            </Link>
            <p className="text-dark-muted max-w-sm mb-8">
              Empowering the sports community in Nepal through technology. Book turfs, manage teams, and compete like a pro.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase text-xs tracking-widest">Platform</h4>
            <ul className="space-y-4 text-dark-muted text-sm">
              <li><Link to="/" className="hover:text-brand-500 transition-colors">Find Turfs</Link></li>
              <li><Link to="/tournaments" className="hover:text-brand-500 transition-colors">Tournaments</Link></li>
              <li><Link to="/matchmaking" className="hover:text-brand-500 transition-colors">Matchmaking</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase text-xs tracking-widest">Contact</h4>
            <ul className="space-y-4 text-dark-muted text-sm">
              <li>Kathmandu, Nepal</li>
              <li>support@playpal.com</li>
              <li>+977 9800000000</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-dark-border text-center text-xs text-dark-muted">
          © 2026 PlayPal. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
