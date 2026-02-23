import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Trophy, Calendar, MapPin, Users, DollarSign, Info, List, CheckCircle2, AlertCircle, XCircle, Clock, ArrowRight, Loader2, Play, Settings, Share2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Navbar } from '../components/Navbar';
import { getTournamentDetails, getTournamentMatches, teamEnroll, generateBracket, initEsewaPayment, updateMatchResult, updateTournamentStatus } from '../lib/api';
import { toast } from 'react-hot-toast';

export function TournamentDetailPage({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details'); // 'details' or 'bracket'
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchData, setMatchData] = useState({ score_a: 0, score_b: 0, winner_id: '' });
  const [teamData, setTeamData] = useState({ 
    name: '',
    contact_number: '',
    player_names: '',
    city: '',
    description: '',
    logo: null
  });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const tData = await getTournamentDetails(id);
      setTournament(tData);
      
      try {
        const mData = await getTournamentMatches(id);
        setMatches(Array.isArray(mData) ? mData : []);
      } catch (mErr) {
        console.warn("Could not fetch matches:", mErr);
        setMatches([]);
      }
    } catch (err) {
      console.error("Could not fetch tournament details:", err);
      toast.error("Failed to load tournament details");
      if (!silent) setTournament(null);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    setProcessing(true);
    const enrollToast = toast.loading('Enrolling team...');
    try {
      const formData = new FormData();
      formData.append('tournament', id);
      formData.append('name', teamData.name);
      formData.append('contact_number', teamData.contact_number);
      formData.append('player_names', teamData.player_names);
      formData.append('city', teamData.city);
      formData.append('description', teamData.description);
      if (teamData.logo) {
        formData.append('logo', teamData.logo);
      }

      const enrollment = await teamEnroll(formData);
      
      if (parseFloat(tournament.registration_fee) > 0) {
        toast.loading('Redirecting to payment...', { id: enrollToast });
        const paymentInfo = await initEsewaPayment('enrollment', enrollment.id);
        
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = paymentInfo.payment_url;
        
        for (const [key, value] of Object.entries(paymentInfo.params)) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          form.appendChild(input);
        }
        
        document.body.appendChild(form);
        form.submit();
      } else {
        toast.success('Successfully enrolled! Waiting for approval.', { id: enrollToast });
        setShowEnrollModal(false);
        await fetchData(true);
      }
    } catch (err) {
      toast.error(err.message || 'Enrollment failed', { id: enrollToast });
    } finally {
      setProcessing(false);
    }
  };

  const handleGenerateBracket = async () => {
    if (!window.confirm("Are you sure? This will lock registrations.")) return;
    setProcessing(true);
    const genToast = toast.loading('Generating bracket...');
    try {
      await generateBracket(id);
      toast.success('Bracket generated!', { id: genToast });
      await fetchData(true);
      setActiveTab('bracket');
    } catch (err) {
      toast.error(err.message || 'Generation failed', { id: genToast });
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateMatch = async (e) => {
    e.preventDefault();
    setProcessing(true);
    const updateToast = toast.loading('Updating result...');
    try {
      await updateMatchResult(selectedMatch.id, matchData);
      toast.success('Result updated!', { id: updateToast });
      setShowMatchModal(false);
      await fetchData(true);
    } catch (err) {
      toast.error(err.message || 'Update failed', { id: updateToast });
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    setProcessing(true);
    const statusToast = toast.loading('Updating status...');
    try {
      await updateTournamentStatus(id, newStatus);
      toast.success('Status updated!', { id: statusToast });
      await fetchData(true);
    } catch (err) {
      toast.error(err.message || 'Update failed', { id: statusToast });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
      <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
      <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Entering the Arena...</p>
    </div>
  );

  if (!tournament) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
      <XCircle className="w-12 h-12 text-red-500 mb-4" />
      <h2 className="text-2xl font-bold mb-4">Arena Not Found</h2>
      <Button onClick={() => navigate('/tournaments')}>Back to Tournaments</Button>
    </div>
  );

  const organizerId = typeof tournament?.organizer === 'object' ? tournament.organizer.id : tournament?.organizer;
  const isOrganizer = user && tournament && String(user.id) === String(organizerId);
  const canEnroll = tournament?.status === 'registration_open' && (Number(tournament?.enrolled_teams_count) || 0) < (Number(tournament?.max_teams) || 0);

  const rounds = {};
  if (Array.isArray(matches)) {
    matches.forEach(match => {
      if (match && match.round_name) {
        if (!rounds[match.round_name]) rounds[match.round_name] = [];
        rounds[match.round_name].push(match);
      }
    });
  }

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />
      
      {/* Dynamic Header */}
      <div className="relative h-[400px] overflow-hidden pt-16">
        <img 
          src={tournament.image || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1000'} 
          className="w-full h-full object-cover opacity-40" 
          alt={tournament.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-12">
          <button 
            onClick={() => navigate('/tournaments')} 
            className="flex items-center text-dark-muted hover:text-brand-500 text-sm font-bold mb-6 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Back to Circuit
          </button>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="animate-fade-in">
              <Badge className="mb-4 bg-brand-500 text-white border-none shadow-neon px-4 py-1.5 font-bold uppercase tracking-widest text-[10px]">
                {tournament.sport}
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">{tournament.name}</h1>
              <div className="flex flex-wrap gap-6 text-dark-muted font-medium">
                <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-brand-500" /> {tournament.location}</span>
                <span className="flex items-center gap-2"><Calendar className="w-5 h-5 text-brand-500" /> {new Date(tournament.start_date).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
            
            <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <Button variant="outline" className="rounded-xl h-12 border-dark-border bg-dark-card/50"><Share2 className="w-4 h-4 mr-2" /> Share</Button>
              {isOrganizer && <Button variant="outline" className="rounded-xl h-12 border-dark-border bg-dark-card/50"><Settings className="w-4 h-4 mr-2" /> Edit</Button>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Tabs Navigation */}
            <div className="flex gap-8 border-b border-dark-border mb-8 animate-fade-in">
              {['details', 'bracket'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 font-bold text-sm uppercase tracking-widest transition-all relative ${
                    activeTab === tab ? 'text-brand-500' : 'text-dark-muted hover:text-white'
                  }`}
                >
                  {tab === 'details' ? 'Overview' : 'Tournament Bracket'}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-500 shadow-neon rounded-t-full" />}
                </button>
              ))}
            </div>

            {activeTab === 'details' ? (
              <div className="space-y-12 animate-fade-in">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {[
                    { label: 'Prize Pool', value: `NPR ${Math.floor(tournament.prize_pool)}`, icon: Trophy },
                    { label: 'Entry Fee', value: `NPR ${Math.floor(tournament.registration_fee)}`, icon: DollarSign },
                    { label: 'Team Slots', value: `${tournament.max_teams}`, icon: Users },
                    { label: 'Format', value: 'Knockout', icon: Play },
                  ].map((stat, i) => (
                    <div key={i} className="bg-dark-card border border-dark-border p-5 rounded-2xl group hover:border-brand-500/30 transition-all">
                      <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <stat.icon className="w-5 h-5 text-brand-500" />
                      </div>
                      <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest mb-1">{stat.label}</p>
                      <p className="text-sm font-bold text-white">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Info className="w-6 h-6 text-brand-500" /> Tournament Info
                  </h3>
                  <p className="text-dark-muted leading-relaxed text-lg bg-dark-card/30 p-8 rounded-3xl border border-dark-border">
                    {tournament.description || "Join this high-stakes tournament and showcase your skills in the arena. Compete against the best local teams for the championship title and amazing rewards. Register your squad now!"}
                  </p>
                </div>

                <div className="space-y-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-brand-500" /> Arena Rules
                  </h3>
                  <div className="bg-dark-card/30 p-8 rounded-3xl border border-dark-border">
                    <p className="text-dark-muted leading-relaxed whitespace-pre-line font-medium">
                      {tournament.rules || "• Official tournament rules apply to all matches.\n• Squads must arrive at the venue 20 minutes before kickoff.\n• Zero tolerance policy for unsportsmanlike behavior.\n• Organizer decisions are final and absolute."}
                    </p>
                  </div>
                </div>

                {isOrganizer && (
                  <div className="p-8 rounded-3xl border border-brand-500/20 bg-brand-500/5 space-y-6">
                    <h3 className="text-xl font-bold text-brand-500">Management Controls</h3>
                    <div className="flex flex-wrap gap-4">
                      {tournament.status === 'registration_open' && matches.length > 0 && (
                        <Button onClick={() => handleUpdateStatus('in_progress')} className="h-12 px-8">Start Tournament</Button>
                      )}
                      {tournament.status === 'in_progress' && (
                        <Button onClick={() => handleUpdateStatus('completed')} className="h-12 px-8 bg-blue-600">Complete Tournament</Button>
                      )}
                      {tournament.status !== 'cancelled' && (
                        <Button variant="danger" onClick={() => handleUpdateStatus('cancelled')} className="h-12 px-8">Cancel Arena</Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-fade-in">
                {matches.length === 0 ? (
                  <div className="text-center py-24 bg-dark-card/30 rounded-[3rem] border-2 border-dashed border-dark-border">
                    <Trophy className="w-20 h-20 text-dark-muted mx-auto mb-6 opacity-20" />
                    <h3 className="text-2xl font-bold text-white mb-4">Bracket Awaiting Generation</h3>
                    <p className="text-dark-muted mb-10 max-w-sm mx-auto font-medium">
                      The battle plan is being finalized. Once the registration locks, the bracket will appear here.
                    </p>
                    {isOrganizer && tournament.enrolled_teams_count >= 4 && (
                      <Button onClick={handleGenerateBracket} className="h-14 px-10 shadow-neon text-lg">
                        Generate Tie-Sheet Now
                      </Button>
                    )}
                    {isOrganizer && tournament.enrolled_teams_count < 4 && (
                      <p className="text-yellow-500 font-bold text-sm uppercase tracking-widest mt-4">
                        Awaiting {4 - tournament.enrolled_teams_count} more squads to initiate bracket
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto pb-12 custom-scrollbar">
                    <div className="flex gap-16 min-w-max px-4">
                      {Object.keys(rounds).sort().map((roundName, roundIdx) => (
                        <div key={roundIdx} className="w-72 space-y-10">
                          <h4 className="text-center font-bold text-brand-500 uppercase text-xs tracking-[0.2em] mb-8 bg-brand-500/5 py-3 rounded-xl border border-brand-500/10">
                            {roundName}
                          </h4>
                          <div className="flex flex-col justify-around h-full space-y-12">
                            {rounds[roundName].map((match, matchIdx) => (
                              <div key={matchIdx} className="relative group">
                                <Card 
                                  className={`border-dark-border transition-all duration-300 relative overflow-hidden ${
                                    match.is_completed ? 'bg-dark-card/40 opacity-80' : 'bg-dark-card shadow-lg'
                                  } ${isOrganizer ? 'cursor-pointer hover:border-brand-500/50 hover:shadow-neon ring-1 ring-transparent hover:ring-brand-500/20' : ''}`}
                                  onClick={() => {
                                    if (isOrganizer) {
                                      console.log("Match clicked:", match.id);
                                      setSelectedMatch(match);
                                      setMatchData({ score_a: match.score_a, score_b: match.score_b, winner_id: match.winner || '' });
                                      setShowMatchModal(true);
                                    }
                                  }}
                                >
                                  {isOrganizer && !match.is_completed && (
                                    <div className="absolute top-0 right-0 p-1">
                                      <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                                    </div>
                                  )}
                                  <div className="p-5 space-y-4">
                                    <div className={`flex justify-between items-center ${match.winner === match.team_a ? 'text-brand-500' : 'text-white'}`}>
                                      <span className="text-sm font-bold truncate max-w-[140px]">{match.team_a_name || (match.team_b_name ? 'TBD' : 'BYE')}</span>
                                      <span className="text-lg font-display">{match.score_a}</span>
                                    </div>
                                    <div className="h-px bg-dark-border/50 relative">
                                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-dark-card px-2 text-[10px] font-bold text-dark-muted">VS</div>
                                    </div>
                                    <div className={`flex justify-between items-center ${match.winner === match.team_b ? 'text-brand-500' : 'text-white'}`}>
                                      <span className="text-sm font-bold truncate max-w-[140px]">{match.team_b_name || (match.team_a_name ? 'TBD' : 'BYE')}</span>
                                      <span className="text-lg font-display">{match.score_b}</span>
                                    </div>
                                  </div>
                                  <div className="bg-dark-bg/50 px-5 py-2 text-[9px] font-bold text-dark-muted flex justify-between uppercase tracking-widest border-t border-dark-border/50">
                                    <span>#{match.match_number}</span>
                                    {match.match_time && <span>{new Date(match.match_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
                                  </div>
                                </Card>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card className="border-dark-border bg-dark-card/50 backdrop-blur-xl shadow-glass sticky top-32 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-brand-500 to-brand-accent shadow-neon" />
              <CardContent className="p-8">
                <div className="space-y-8">
                  <div>
                    <h4 className="text-xs font-bold text-dark-muted uppercase mb-6 tracking-widest">Enrollment Status</h4>
                    <div className="flex items-center justify-between mb-3 font-bold">
                      <span className="text-white">Active Squads</span>
                      <span className="text-brand-500">{tournament.enrolled_teams_count} / {tournament.max_teams}</span>
                    </div>
                    <div className="w-full bg-dark-bg rounded-full h-2.5 mb-2 border border-dark-border p-0.5">
                      <div 
                        className="bg-gradient-to-r from-brand-500 to-brand-accent h-full rounded-full transition-all duration-1000 shadow-neon" 
                        style={{ width: `${(tournament.enrolled_teams_count / tournament.max_teams) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-dark-muted text-right font-bold uppercase tracking-wider">
                      {tournament.max_teams - tournament.enrolled_teams_count} slots remaining
                    </p>
                  </div>

                  {isOrganizer ? (
                    <div className="space-y-4">
                      <Button onClick={() => navigate('/dashboard/host')} className="w-full h-14 rounded-xl shadow-neon">
                        Organizer Controls
                      </Button>
                    </div>
                  ) : tournament.user_enrollment ? (
                    <div className="bg-dark-bg/50 rounded-2xl p-6 border border-dark-border text-center">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                        tournament.user_enrollment.status === 'approved' || tournament.user_enrollment.status === 'paid' ? 'bg-brand-500/10 text-brand-500 shadow-neon' : 
                        tournament.user_enrollment.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                      }`}>
                        {tournament.user_enrollment.status === 'approved' || tournament.user_enrollment.status === 'paid' ? <CheckCircle2 className="w-7 h-7" /> : 
                         tournament.user_enrollment.status === 'rejected' ? <XCircle className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
                      </div>
                      <h4 className="text-lg font-bold text-white mb-1">
                        {tournament.user_enrollment.status === 'paid' ? 'Arena Access Granted!' :
                         tournament.user_enrollment.status === 'approved' ? 'Enrollment Approved' : 
                         tournament.user_enrollment.status === 'rejected' ? 'Access Denied' : 'Pending Verification'}
                      </h4>
                      <p className="text-xs text-dark-muted mb-6 font-medium">Team: <span className="text-white">{tournament.user_enrollment.team_name}</span></p>
                      
                      {tournament.user_enrollment.status === 'approved' && parseFloat(tournament.registration_fee) > 0 && (
                        <Button 
                          onClick={async () => {
                            try {
                              setProcessing(true);
                              const paymentInfo = await initEsewaPayment('enrollment', tournament.user_enrollment.id);
                              const form = document.createElement('form');
                              form.method = 'POST';
                              form.action = paymentInfo.payment_url;
                              for (const [key, value] of Object.entries(paymentInfo.params)) {
                                const input = document.createElement('input');
                                input.type = 'hidden';
                                input.name = key;
                                input.value = value;
                                form.appendChild(input);
                              }
                              document.body.appendChild(form);
                              form.submit();
                            } catch (err) {
                              toast.error(err.message);
                            } finally {
                              setProcessing(false);
                            }
                          }}
                          className="w-full h-12 rounded-xl shadow-neon"
                        >
                          Complete Payment (NPR {Math.floor(tournament.registration_fee)})
                        </Button>
                      )}
                    </div>
                  ) : canEnroll ? (
                    <Button onClick={() => setShowEnrollModal(true)} className="w-full h-16 rounded-2xl text-xl shadow-neon">
                      Enroll Your Team <ArrowRight className="ml-2 w-6 h-6" />
                    </Button>
                  ) : (
                    <Button disabled className="w-full h-16 rounded-2xl text-xl bg-dark-bg border border-dark-border text-dark-muted">
                      Arena Closed
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="bg-dark-card/50 border border-dark-border p-8 rounded-3xl">
              <h4 className="text-xs font-bold text-dark-muted uppercase mb-6 tracking-widest">Arena Master</h4>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/20 flex items-center justify-center text-brand-500 font-bold text-xl border border-brand-500/20">
                  {(tournament.organizer_name || 'H').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-white">{tournament?.organizer_name || 'Verified Host'}</p>
                  <p className="text-xs text-brand-500 font-bold uppercase tracking-widest">Elite Organizer</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enroll Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 bg-dark-bg/90 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-fade-in">
          <Card className="max-w-2xl w-full p-10 shadow-glass border-brand-500/20 relative">
            <button onClick={() => setShowEnrollModal(false)} className="absolute top-8 right-8 text-dark-muted hover:text-white transition-colors">
              <XCircle className="w-8 h-8" />
            </button>
            
            <form onSubmit={handleEnroll} className="space-y-8">
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-brand-500/20">
                  <Trophy className="w-10 h-10 text-brand-500" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Initialize Team Enrollment</h2>
                <p className="text-dark-muted font-medium">Assemble your squad for {tournament.name}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[50vh] overflow-y-auto pr-4 custom-scrollbar">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Team Designation</label>
                    <Input required placeholder="e.g., Cyber Knights" value={teamData.name} onChange={(e) => setTeamData({...teamData, name: e.target.value})} className="bg-dark-bg/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Secure Contact</label>
                    <Input required placeholder="98XXXXXXXX" value={teamData.contact_number} onChange={(e) => setTeamData({...teamData, contact_number: e.target.value})} className="bg-dark-bg/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Home City</label>
                    <Input required placeholder="Kathmandu" value={teamData.city} onChange={(e) => setTeamData({...teamData, city: e.target.value})} className="bg-dark-bg/50" />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Squad Roster</label>
                    <textarea 
                      className="w-full h-[108px] rounded-xl border border-dark-border bg-dark-bg/50 p-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                      placeholder="Enter player names (comma separated)"
                      value={teamData.player_names}
                      onChange={(e) => setTeamData({...teamData, player_names: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1">Squad Insignia</label>
                    <Input type="file" accept="image/*" onChange={(e) => setTeamData({...teamData, logo: e.target.files[0]})} className="bg-dark-bg/50 pt-2.5" />
                  </div>
                </div>
              </div>

              {parseFloat(tournament.registration_fee) > 0 && (
                <div className="bg-brand-500/5 p-5 rounded-2xl border border-brand-500/20 flex justify-between items-center">
                  <span className="text-sm font-bold text-dark-muted uppercase tracking-widest">Entry Protocol Fee</span>
                  <span className="text-xl font-bold text-brand-500">NPR {Math.floor(tournament.registration_fee)}</span>
                </div>
              )}

              <Button type="submit" disabled={processing} className="w-full h-16 rounded-2xl text-xl shadow-neon">
                {processing ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Confirm Arena Entry'}
              </Button>
            </form>
          </Card>
        </div>
      )}

      {/* Match Update Modal */}
      {showMatchModal && selectedMatch && (
        <div className="fixed inset-0 bg-dark-bg/90 backdrop-blur-xl flex items-center justify-center z-[100] p-6 animate-fade-in">
          <Card className="max-w-md w-full p-10 shadow-glass border-brand-500/20 relative">
            <button onClick={() => setShowMatchModal(false)} className="absolute top-8 right-8 text-dark-muted hover:text-white transition-colors">
              <XCircle className="w-8 h-8" />
            </button>
            
            <form onSubmit={handleUpdateMatch} className="space-y-10">
              <h2 className="text-2xl font-bold text-white text-center">Record Arena Outcome</h2>
              
              <div className="grid grid-cols-2 gap-10">
                <div className="text-center space-y-4">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-[0.2em] block truncate">{selectedMatch.team_a_name || 'SQUAD A'}</label>
                  <Input 
                    type="number" 
                    value={matchData.score_a}
                    onChange={(e) => setMatchData({ ...matchData, score_a: parseInt(e.target.value) || 0 })}
                    className="h-20 text-center text-4xl font-display bg-dark-bg/50 border-2"
                  />
                </div>
                <div className="text-center space-y-4">
                  <label className="text-[10px] font-bold text-dark-muted uppercase tracking-[0.2em] block truncate">{selectedMatch.team_b_name || 'SQUAD B'}</label>
                  <Input 
                    type="number" 
                    value={matchData.score_b}
                    onChange={(e) => setMatchData({ ...matchData, score_b: parseInt(e.target.value) || 0 })}
                    className="h-20 text-center text-4xl font-display bg-dark-bg/50 border-2"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold text-dark-muted uppercase tracking-widest text-center block">Declare Victor</label>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant={matchData.winner_id === selectedMatch.team_a ? 'default' : 'outline'}
                    onClick={() => setMatchData({ ...matchData, winner_id: selectedMatch.team_a })}
                    className="h-14 truncate rounded-xl font-bold"
                    disabled={!selectedMatch.team_a}
                  >
                    {selectedMatch.team_a_name || 'SQUAD A'}
                  </Button>
                  <Button
                    type="button"
                    variant={matchData.winner_id === selectedMatch.team_b ? 'default' : 'outline'}
                    onClick={() => setMatchData({ ...matchData, winner_id: selectedMatch.team_b })}
                    className="h-14 truncate rounded-xl font-bold"
                    disabled={!selectedMatch.team_b}
                  >
                    {selectedMatch.team_b_name || 'SQUAD B'}
                  </Button>
                </div>
              </div>

              <Button type="submit" disabled={processing || !matchData.winner_id} className="w-full h-14 rounded-xl shadow-neon text-lg">
                {processing ? 'Uploading Protocol...' : 'Finalize Outcome'}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default TournamentDetailPage;
