import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Star, Clock, Info, Calendar, ChevronLeft, CheckCircle2, Users, Shield, ArrowRight, Loader2, Play, Globe, Zap } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { getTurfs, getTurfAvailability, createBooking, initEsewaPayment, BASE_URL } from '../lib/api';
import { Navbar } from '../components/Navbar';
import { toast } from 'react-hot-toast';

export function TurfDetailPage({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [turf, setTurf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchTurfDetails();
  }, [id]);

  useEffect(() => {
    if (id && selectedDate) {
      fetchAvailability();
    }
  }, [id, selectedDate]);

  const fetchTurfDetails = async () => {
    try {
      const data = await getTurfs();
      const turfsList = Array.isArray(data) ? data : [];
      const turfId = parseInt(id);
      if (isNaN(turfId)) {
        setTurf(null);
        return;
      }
      const foundTurf = turfsList.find(t => t.id === turfId);
      setTurf(foundTurf);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load arena data');
      setTurf(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      const slots = await getTurfAvailability(id, selectedDate);
      setAvailableSlots(Array.isArray(slots) ? slots : []);
      setSelectedSlot(null);
    } catch (err) {
      console.error(err);
      setAvailableSlots([]);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot) return;
    
    setBookingLoading(true);
    const bookingToast = toast.loading('Establishing booking protocol...');
    try {
      const booking = await createBooking({
        turf: parseInt(id),
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time
      });
      
      toast.loading('Redirecting to secure payment...', { id: bookingToast });
      const paymentInfo = await initEsewaPayment('booking', booking.id);
      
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
      toast.error(err.message || 'Booking failed', { id: bookingToast });
    } finally {
      setBookingLoading(false);
    }
  };

  const allSlots = [];
  for (let hour = 6; hour < 22; hour++) {
    const startTimeStr = `${selectedDate}T${hour.toString().padStart(2, '0')}:00:00.000Z`;
    const endTimeStr = `${selectedDate}T${(hour + 1).toString().padStart(2, '0')}:00:00.000Z`;
    
    allSlots.push({
      start_time: startTimeStr,
      end_time: endTimeStr,
      display: `${hour}:00 - ${hour + 1}:00`
    });
  }

  const isSlotBooked = (slot) => {
    return !(availableSlots || []).some(s => {
      try {
        const backendStart = new Date(s.start_time).toISOString();
        return backendStart === slot.start_time;
      } catch (e) {
        return false;
      }
    });
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
      <Loader2 className="w-10 h-10 text-brand-500 animate-spin mb-4" />
      <p className="text-dark-muted font-bold tracking-widest uppercase text-xs">Scanning Arena Details...</p>
    </div>
  );

  if (!turf) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
      <Shield className="w-12 h-12 text-red-500 mb-4" />
      <h2 className="text-2xl font-bold mb-4">Arena Protocol Not Found</h2>
      <Button onClick={() => navigate('/')}>Return to Base</Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text pb-20">
      <Navbar user={user} onLogout={onLogout} />
      
      {/* Dynamic Header */}
      <div className="relative h-[450px] overflow-hidden pt-16">
        <ImageWithFallback 
          src={turf.image ? (turf.image.startsWith('http') ? turf.image : `${BASE_URL}${turf.image}`) : null} 
          alt={turf.name} 
          className="w-full h-full object-cover opacity-40" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-12">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center text-dark-muted hover:text-brand-500 text-sm font-bold mb-6 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Return to Discovery
          </button>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge className="bg-brand-500 text-white border-none shadow-neon px-4 py-1.5 font-bold uppercase tracking-widest text-[10px]">
                  Premium Arena
                </Badge>
                <div className="flex items-center gap-1 text-yellow-500 bg-dark-bg/60 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" /> 4.8
                </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">{turf.name}</h1>
              <div className="flex flex-wrap gap-6 text-dark-muted font-medium">
                <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-brand-500" /> {turf.location}</span>
                <span className="flex items-center gap-2"><Clock className="w-5 h-5 text-brand-500" /> Open: 06:00 - 22:00</span>
              </div>
            </div>
            
            <div className="flex gap-3 bg-dark-card/50 backdrop-blur-md border border-dark-border p-4 rounded-3xl items-center">
              <div className="text-right mr-4">
                <p className="text-[10px] font-bold text-dark-muted uppercase tracking-widest">Rate Protocol</p>
                <p className="text-2xl font-bold text-brand-500">NPR {turf.price_per_hour}</p>
              </div>
              <Badge className="bg-brand-500/10 text-brand-500 border-none px-3 py-1 font-bold text-xs">Per Hour</Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Info Area */}
          <div className="lg:col-span-2 space-y-12">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 animate-fade-in">
              {[
                { label: 'Capacity', value: '5v5 / 7v7', icon: Users },
                { label: 'Surface', value: 'Pro Grass', icon: Play },
                { label: 'Status', value: 'Active', icon: Zap },
                { label: 'Verified', value: 'Elite Venue', icon: Shield },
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

            <div className="space-y-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Info className="w-6 h-6 text-brand-500" /> Venue Specifications
              </h3>
              <p className="text-dark-muted leading-relaxed text-lg bg-dark-card/30 p-8 rounded-3xl border border-dark-border">
                {turf.description || "This premium artificial turf facility offers state-of-the-art playing conditions. Engineered for professional performance, the arena features high-grade artificial grass, advanced floodlighting for nighttime matches, and full-service amenities to ensure an elite sporting experience."}
              </p>
            </div>

            <div className="space-y-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Globe className="w-6 h-6 text-brand-500" /> Available Protocols (Amenities)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {['Floodlights', 'Parking', 'Showers', 'Changing Rooms', 'Cafeteria', 'Wi-Fi'].map((item) => (
                  <div key={item} className="flex items-center gap-3 bg-dark-card/50 border border-dark-border p-4 rounded-2xl hover:border-brand-500/30 transition-colors">
                    <CheckCircle2 className="w-4 h-4 text-brand-500" />
                    <span className="text-sm font-bold text-dark-text">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="space-y-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Card className="border-dark-border bg-dark-card/50 backdrop-blur-xl shadow-glass sticky top-32 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-brand-500 to-brand-accent shadow-neon" />
              <CardContent className="p-8">
                <div className="space-y-8">
                  <div>
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1 mb-4 block flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-brand-500" /> Deployment Date
                    </label>
                    <input 
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full h-14 rounded-xl border border-dark-border bg-dark-bg/50 px-4 text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-dark-muted uppercase tracking-widest ml-1 mb-4 block flex items-center gap-2">
                      <Clock className="w-4 h-4 text-brand-500" /> Available Slots
                    </label>
                    <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {allSlots.map((slot, index) => {
                        const booked = isSlotBooked(slot);
                        const isSelected = selectedSlot?.start_time === slot.start_time;
                        
                        return (
                          <button
                            key={index}
                            disabled={booked}
                            onClick={() => setSelectedSlot(slot)}
                            className={`
                              h-12 text-xs font-bold rounded-xl border-2 transition-all relative overflow-hidden group
                              ${booked 
                                ? 'border-red-500/20 bg-red-500/5 text-red-500 cursor-not-allowed opacity-50' 
                                : isSelected
                                  ? 'border-brand-500 bg-brand-500 text-white shadow-neon'
                                  : 'border-dark-border bg-dark-bg/50 text-dark-muted hover:border-brand-500/50 hover:text-white'
                              }
                            `}
                          >
                            {slot.display}
                            {booked && (
                              <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center">
                                <span className="rotate-[-15deg] scale-150 opacity-20 font-black tracking-tighter">BOOKED</span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-dark-border">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-xs font-bold text-dark-muted uppercase tracking-widest">Protocol Cost</span>
                      <span className="text-2xl font-bold text-white">NPR {selectedSlot ? turf.price_per_hour : 0}</span>
                    </div>

                    <Button 
                      onClick={handleBooking}
                      disabled={!selectedSlot || bookingLoading}
                      className="w-full h-16 rounded-2xl text-lg shadow-neon group"
                    >
                      {bookingLoading ? (
                        <><Loader2 className="w-5 h-5 mr-3 animate-spin" /> Processing...</>
                      ) : (
                        <>Establish Booking <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-brand-500/5 border border-brand-500/20 rounded-3xl p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0">
                <Info className="w-5 h-5 text-brand-500" />
              </div>
              <p className="text-xs text-dark-muted leading-relaxed font-medium">
                Cancellation is free up to <span className="text-brand-500 font-bold">2 hours</span> before the start of your booking protocol.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TurfDetailPage;
