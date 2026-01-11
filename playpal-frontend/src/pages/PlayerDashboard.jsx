import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Gamepad2, Trophy, Calendar, Clock, User, ArrowRight, Settings, MapPin, Activity, Loader2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { getPlayerStats } from '../lib/api';

export function PlayerDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ stats: [], recent_activity: [] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await getPlayerStats();
      setData(result);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (name) => {
    const icons = {
      Gamepad2: Gamepad2,
      Trophy: Trophy,
      Calendar: Calendar,
      Clock: Clock
    };
    return icons[name] || Activity;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Syncing Command Center...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 pt-32">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold mb-2">Command <span className="text-brand-500">Center</span></h1>
            <p className="text-dark-muted font-medium flex items-center gap-2">
              Welcome back, {user?.first_name || user?.username} 
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-xl" onClick={() => navigate('/profile')}><Settings className="w-4 h-4 mr-2" /> Settings</Button>
            <Button className="rounded-xl" onClick={() => navigate('/matchmaking')}><Activity className="w-4 h-4 mr-2" /> New Match</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Stats Area */}
          <div className="lg:col-span-2 space-y-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {data.stats.map((stat, i) => {
                const Icon = getIcon(stat.icon);
                return (
                  <Card key={i} className="hover:border-brand-500/30">
                    <CardContent className="p-6">
                      <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                      <p className="text-xs text-dark-muted font-bold uppercase tracking-wider">{stat.label}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Recent Activity Table */}
            <Card className="border-dark-border bg-dark-card/50">
              <CardHeader className="flex flex-row items-center justify-between border-b border-dark-border px-8">
                <CardTitle>Recent Activity</CardTitle>
                <Button variant="ghost" size="sm" className="text-brand-500">View All</Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-xs text-dark-muted font-bold uppercase tracking-widest bg-white/5">
                        <th className="px-8 py-4">Event</th>
                        <th className="px-6 py-4">Location</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-8 py-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border">
                      {data.recent_activity.length > 0 ? data.recent_activity.map((activity) => (
                        <tr key={activity.id} className="group hover:bg-white/5 transition-colors">
                          <td className="px-8 py-5">
                            <div>
                              <p className="font-bold text-white group-hover:text-brand-500 transition-colors">{activity.name}</p>
                              <p className="text-xs text-dark-muted">{activity.type}</p>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-1.5 text-sm text-dark-muted">
                              <MapPin className="w-3.5 h-3.5" /> {activity.location}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-sm text-dark-muted">{activity.date}</td>
                          <td className="px-8 py-5 text-right">
                            <Badge className={`${
                              ['Confirmed', 'completed', 'open'].includes(activity.result)
                                ? 'bg-brand-500/10 text-brand-500' 
                                : 'bg-white/5 text-dark-muted'
                            } border-none px-3 py-1 capitalize`}>
                              {activity.result}
                            </Badge>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="4" className="px-8 py-12 text-center text-dark-muted font-medium">
                            No recent activity found. Start playing to see updates!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {/* Profile Card */}
            <Card className="relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-brand-500 to-brand-accent opacity-20" />
              <CardContent className="pt-12 px-8 pb-8 flex flex-col items-center relative z-10">
                <div className="w-24 h-24 rounded-[2rem] bg-dark-card border-4 border-dark-bg p-1 mb-4 shadow-glass transition-transform group-hover:scale-105">
                  <div className="w-full h-full rounded-[1.7rem] bg-brand-500 flex items-center justify-center text-white text-3xl font-bold">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{user?.first_name || user?.username}</h3>
                <p className="text-dark-muted font-medium mb-6">Pro Player</p>
                
                <div className="w-full space-y-4">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-dark-border">
                    <span className="text-sm text-dark-muted">Skill Level</span>
                    <span className="text-sm font-bold text-brand-500">Elite</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-dark-border">
                    <span className="text-sm text-dark-muted">Matches</span>
                    <span className="text-sm font-bold text-white">{data.stats.find(s => s.label === 'Games Played')?.value || 0}</span>
                  </div>
                </div>

                <Button variant="outline" className="w-full mt-6 rounded-xl group" onClick={() => navigate('/profile')}>
                  Edit Profile <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-brand-500/5 border-brand-500/20">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3">
                <Button variant="ghost" className="justify-start hover:bg-brand-500/10 text-dark-text" onClick={() => navigate('/')}>Book a Court</Button>
                <Button variant="ghost" className="justify-start hover:bg-brand-500/10 text-dark-text" onClick={() => navigate('/tournaments')}>Join Tournament</Button>
                <Button variant="ghost" className="justify-start hover:bg-brand-500/10 text-dark-text" onClick={() => navigate('/matchmaking')}>Find Teammates</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
