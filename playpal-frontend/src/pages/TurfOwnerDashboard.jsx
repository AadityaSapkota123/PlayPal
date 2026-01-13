import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { 
  DollarSign, 
  Calendar, 
  Clock, 
  Users, 
  Plus, 
  Settings, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  MoreVertical,
  ChevronRight,
  User
} from 'lucide-react';
import { getBookingHistory, cancelBooking, manualBooking } from '../lib/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function TurfOwnerDashboard({ user, onLogout }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [showManualBooking, setShowManualBooking] = useState(false);
  const [manualData, setManualData] = useState({
    customer_name: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '08:00',
    end_time: '09:00'
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getBookingHistory();
      setBookings(Array.isArray(data) ? data : []);
      calculateStats(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Failed to load venue metrics.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = data.filter(b => b.start_time.startsWith(today) && b.status !== 'cancelled').length;
    
    const revenue = data
      .filter(b => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + parseFloat(b.total_price || 0), 0);

    const totalCustomers = new Set(data.map(b => b.user_id)).size;

    setStats([
      { label: 'Total Revenue', value: `NPR ${revenue.toLocaleString()}`, icon: DollarSign, color: 'text-brand-500', bg: 'bg-brand-500/10' },
      { label: 'Today\'s Bookings', value: todayBookings.toString(), icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
      { label: 'Active Slots', value: data.filter(b => b.status === 'confirmed').length.toString(), icon: Clock, color: 'text-purple-500', bg: 'bg-purple-500/10' },
      { label: 'Total Customers', value: totalCustomers.toString(), icon: Users, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    ]);
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to terminate this reservation? This cannot be undone.")) return;
    const cancelToast = toast.loading('Terminating reservation...');
    try {
      await cancelBooking(bookingId);
      toast.success('Reservation cancelled and slot released.', { id: cancelToast });
      fetchData();
    } catch (err) {
      toast.error(err.message, { id: cancelToast });
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const saveToast = toast.loading('Initializing manual booking...');
    try {
      const startTime = `${manualData.date}T${manualData.start_time}:00`;
      const endTime = `${manualData.date}T${manualData.end_time}:00`;
      
      await manualBooking({
        customer_name: manualData.customer_name,
        start_time: startTime,
        end_time: endTime
      });
      
      toast.success('Manual booking confirmed!', { id: saveToast });
      setShowManualBooking(false);
      fetchData();
    } catch (err) {
      toast.error(err.message, { id: saveToast });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
        <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Syncing Venue Command...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 pt-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold mb-2">Venue <span className="text-brand-500">Command</span></h1>
            <p className="text-dark-muted font-medium flex items-center gap-2">
              Operational control for your sports facility
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="rounded-xl" 
              onClick={() => navigate('/turf-management')}
            >
              <Settings className="w-4 h-4 mr-2" /> Venue Settings
            </Button>
            <Button 
              className="rounded-xl shadow-neon" 
              onClick={() => setShowManualBooking(true)}
            >
              <Plus className="w-4 h-4 mr-2" /> Manual Booking
            </Button>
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
                <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                <p className="text-xs text-dark-muted font-bold uppercase tracking-widest">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <Card className="border-dark-border bg-dark-card/50">
            <CardHeader className="flex flex-row items-center justify-between border-b border-dark-border px-8">
              <CardTitle>Reservation Schedule</CardTitle>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="text-xs font-bold text-dark-muted uppercase tracking-widest">Live Updates</span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs text-dark-muted font-bold uppercase tracking-widest bg-white/5 border-b border-dark-border">
                      <th className="px-8 py-4">Customer</th>
                      <th className="px-6 py-4">Designation</th>
                      <th className="px-6 py-4">Time Slot</th>
                      <th className="px-6 py-4">Revenue</th>
                      <th className="px-8 py-4 text-right">Status / Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-border">
                    {bookings.length > 0 ? bookings.map((booking) => (
                      <tr key={booking.id} className="group hover:bg-white/5 transition-colors">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-center group-hover:border-brand-500/30 transition-colors">
                              <User className="w-5 h-5 text-dark-muted group-hover:text-brand-500 transition-colors" />
                            </div>
                            <div>
                              <p className="font-bold text-white group-hover:text-brand-500 transition-colors">{booking.user_name || 'Manual Entry'}</p>
                              <p className="text-[10px] text-dark-muted font-bold uppercase tracking-widest">ID: {booking.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <Badge variant="outline" className="border-dark-border text-dark-muted capitalize font-medium">{booking.turf_name}</Badge>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-dark-text font-medium">
                            <Clock className={`w-3.5 h-3.5 ${booking.status === 'cancelled' ? 'text-red-500' : 'text-brand-500'}`} /> 
                            {new Date(booking.start_time).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(booking.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm font-bold text-white">NPR {booking.total_price}</td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <Badge className={`${
                              booking.status === 'confirmed' ? 'bg-brand-500/10 text-brand-500' :
                              booking.status === 'completed' ? 'bg-blue-500/10 text-blue-500' :
                              booking.status === 'cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
                            } border-none px-3 py-1 capitalize`}>
                              {booking.status}
                            </Badge>
                            {booking.status === 'confirmed' && (
                              <button 
                                onClick={() => handleCancelBooking(booking.id)}
                                className="p-2 hover:bg-red-500/10 rounded-lg text-red-500 transition-colors group/btn"
                                title="Cancel Reservation"
                              >
                                <XCircle className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="5" className="px-8 py-20 text-center">
                          <Calendar className="w-12 h-12 text-dark-muted mx-auto mb-4 opacity-20" />
                          <h3 className="text-xl font-bold text-white mb-1">No Reservations Found</h3>
                          <p className="text-sm text-dark-muted">Your venue schedule is currently empty.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Manual Booking Modal */}
      {showManualBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fade-in">
          <div className="absolute inset-0 bg-dark-bg/80 backdrop-blur-sm" onClick={() => setShowManualBooking(false)} />
          <Card className="w-full max-w-md relative z-10 border-brand-500/30 bg-dark-card shadow-2xl">
            <CardHeader className="border-b border-dark-border px-8">
              <CardTitle className="text-2xl">Manual <span className="text-brand-500">Booking</span></CardTitle>
            </CardHeader>
            <form onSubmit={handleManualSubmit}>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Customer Identification</Label>
                  <Input 
                    required
                    placeholder="Enter customer name or phone"
                    className="bg-dark-bg/50 h-12 border-dark-border focus:border-brand-500/50"
                    value={manualData.customer_name}
                    onChange={(e) => setManualData({...manualData, customer_name: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Operational Date</Label>
                  <Input 
                    type="date"
                    required
                    className="bg-dark-bg/50 h-12 border-dark-border focus:border-brand-500/50"
                    value={manualData.date}
                    onChange={(e) => setManualData({...manualData, date: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Commence</Label>
                    <Input 
                      type="time"
                      required
                      className="bg-dark-bg/50 h-12 border-dark-border focus:border-brand-500/50"
                      value={manualData.start_time}
                      onChange={(e) => setManualData({...manualData, start_time: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold text-dark-muted uppercase tracking-widest ml-1">Terminate</Label>
                    <Input 
                      type="time"
                      required
                      className="bg-dark-bg/50 h-12 border-dark-border focus:border-brand-500/50"
                      value={manualData.end_time}
                      onChange={(e) => setManualData({...manualData, end_time: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
              <div className="p-8 pt-0 flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => setShowManualBooking(false)}
                >
                  Abort
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 h-12 rounded-xl shadow-neon"
                >
                  Confirm Entry
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
