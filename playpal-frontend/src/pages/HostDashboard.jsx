import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Trophy, Users, Clock, CheckCircle2, XCircle, Search, Plus, Loader2, BarChart, ArrowRight } from 'lucide-react';
import { getHostEnrollments, enrollmentAction, getHostTournaments } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export function HostDashboard({ user, onLogout }) {
  const [enrollments, setEnrollments] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [enrollData, tourData] = await Promise.all([
        getHostEnrollments(),
        getHostTournaments()
      ]);
      setEnrollments(Array.isArray(enrollData) ? enrollData : []);
      setTournaments(Array.isArray(tourData) ? tourData : []);
    } catch (err) {
      toast.error("Failed to sync with command center.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    setProcessingId(id);
    const toastId = toast.loading(`${action === 'approve' ? 'Approving' : 'Rejecting'} team...`);
    try {
      const updated = await enrollmentAction(id, action);
      toast.success(`Team ${updated.status}`, { id: toastId });
      setEnrollments(prev => prev.map(e => e.id === id ? { ...e, status: updated.status } : e));
      fetchData(); // Refresh all data
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setProcessingId(null);
    }
  };

  const pendingEnrollments = enrollments.filter(e => e.status === 'pending' || e.status === 'paid');
  const otherEnrollments = enrollments.filter(e => e.status !== 'pending' && e.status !== 'paid');
  const activeTournaments = tournaments.filter(t => t.status !== 'completed');

  const stats = [
    { label: 'Active Tournaments', value: activeTournaments.filter(t => t.is_approved).length, icon: Trophy, color: 'text-brand-500', bg: 'bg-brand-500/10' },
    { label: 'Pending Requests', value: pendingEnrollments.length, icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { label: 'Total Teams', value: new Set(enrollments.map(e => e.team_id)).size, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Completed Events', value: tournaments.filter(t => t.status === 'completed').length, icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Accessing Organizer Hub...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 pt-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold mb-2">Organizer <span className="text-brand-500">Hub</span></h1>
            <p className="text-dark-muted font-medium flex items-center gap-2">
              Manage your tournaments and event enrollments
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-xl"><BarChart className="w-4 h-4 mr-2" /> Analytics</Button>
            <Button className="rounded-xl" onClick={() => navigate('/tournaments/create')}><Plus className="w-4 h-4 mr-2" /> New Tournament</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {stats.map((stat, i) => (
            <Card key={i} className="hover:border-brand-500/30 group">
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-1">{String(stat.value).padStart(2, '0')}</h3>
                <p className="text-xs text-dark-muted font-bold uppercase tracking-widest">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          {/* Pending Enrollments */}
          <div className="lg:col-span-2">
            <Card className="border-dark-border bg-dark-card/50">
              <CardHeader className="flex flex-row items-center justify-between border-b border-dark-border px-8">
                <CardTitle>Pending Requests</CardTitle>
                <Button variant="ghost" size="sm" className="text-brand-500" onClick={fetchData}>Refresh</Button>
              </CardHeader>
              <CardContent className="p-0">
                {pendingEnrollments.length > 0 ? (
                  <div className="divide-y divide-dark-border">
                    {pendingEnrollments.map((e) => (
                      <div key={e.id} className="p-6 flex flex-wrap justify-between items-center gap-4 hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="font-bold text-white">{e.team_name}</h3>
                            <p className="text-sm text-dark-muted">Wants to join: <span className="font-semibold text-dark-text">{e.tournament_name}</span></p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => handleAction(e.id, 'reject')}
                            disabled={processingId === e.id}
                            variant="outline" 
                            className="rounded-xl border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Reject
                          </Button>
                          <Button 
                            onClick={() => handleAction(e.id, 'approve')}
                            disabled={processingId === e.id}
                            className="rounded-xl"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-8 py-16 text-center">
                    <Trophy className="w-10 h-10 text-dark-muted mx-auto mb-4 opacity-30" />
                    <h3 className="font-bold text-white">All Clear!</h3>
                    <p className="text-sm text-dark-muted">No pending enrollment requests.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* History & Active Tournaments */}
          <div className="space-y-8">
            <Card className="bg-dark-card/50 border-dark-border">
              <CardHeader>
                <CardTitle className="text-lg">Active Tournaments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeTournaments.length > 0 ? activeTournaments.map(t => (
                  <div key={t.id} className="p-4 rounded-xl bg-white/5 border border-dark-border flex justify-between items-center group hover:border-brand-500/30 cursor-pointer" onClick={() => navigate(`/tournaments/${t.id}`)}>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-white group-hover:text-brand-500 transition-colors">{t.name}</p>
                        {!t.is_approved && (
                          <Badge className="bg-yellow-500/10 text-yellow-500 border-none text-[10px] py-0 px-1.5 h-4">Pending</Badge>
                        )}
                      </div>
                      <p className="text-xs text-dark-muted">{t.enrolled_teams_count} / {t.max_teams} Teams</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-dark-muted group-hover:text-brand-500 group-hover:translate-x-1 transition-transform" />
                  </div>
                )) : (
                  <p className="text-sm text-dark-muted text-center py-4">No active tournaments.</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-dark-card/50 border-dark-border">
              <CardHeader>
                <CardTitle className="text-lg">Enrollment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                  {otherEnrollments.length > 0 ? otherEnrollments.map(e => (
                    <div key={e.id} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-white/5">
                      <p className="text-dark-text font-medium">{e.team_name}</p>
                      <Badge className={`${e.status === 'approved' || e.status === 'paid' ? 'bg-brand-500/10 text-brand-500' : 'bg-red-500/10 text-red-500'} border-none text-xs`}>
                        {e.status}
                      </Badge>
                    </div>
                  )) : (
                    <p className="text-sm text-dark-muted text-center py-4">No past enrollments.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
