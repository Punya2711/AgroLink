
import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { INITIAL_EQUIPMENT } from '../constants';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, User, Star, ShieldCheck, CheckCircle, ArrowLeft, Info, Zap, MapPin, Phone, MessageSquare } from 'lucide-react';
import { format, addHours, parseISO } from 'date-fns';
import { cn } from '../lib/utils';

export default function BookingPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const equipment = INITIAL_EQUIPMENT.find(e => e.id === id);

  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [duration, setDuration] = useState(2);
  const [includeOperator, setIncludeOperator] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const totalPrice = useMemo(() => {
    if (!equipment) return 0;
    const base = equipment.price_per_hour * duration;
    const operatorCost = includeOperator ? (equipment.price_per_hour * 0.2 * duration) : 0;
    return base + operatorCost;
  }, [equipment, duration, includeOperator]);

  const handleBooking = async () => {
    if (!equipment || !profile) return;
    setIsSubmitting(true);
    try {
      const bookingData = {
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        farmerId: profile.uid,
        ownerId: equipment.ownerId,
        date,
        timeSlot,
        duration,
        totalPrice,
        status: 'pending',
        includeOperator,
        createdAt: new Date().toISOString(),
      };
      await addDoc(collection(db, 'bookings'), bookingData);
      setIsSuccess(true);
      setTimeout(() => navigate('/farmer-dashboard'), 3000);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!equipment) return <div className="h-screen flex items-center justify-center">Equipment not found</div>;

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#1B4332]/60 hover:text-[#1B4332] mb-8 transition-colors font-bold"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Search
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Equipment Info */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-[#1B4332]/5 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#1B4332]/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
              
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-4 py-1.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-xs font-black uppercase tracking-widest">{equipment.type}</span>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-bold">{equipment.rating} ({equipment.reviews} {t('reviews')})</span>
                      </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">{equipment.name}</h1>
                    <div className="flex items-center gap-4 text-[#1B4332]/60">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm font-medium">Bengaluru, KA</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-700">Verified Listing</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[#1B4332]/40 font-bold uppercase tracking-widest mb-1">{t('pricePerHour')}</p>
                    <p className="text-5xl font-black text-[#1B4332]">₹{equipment.price_per_hour}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#1B4332]/5">
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <User className="w-5 h-5" />
                      {t('owner')} Information
                    </h3>
                    <div className="flex items-center gap-4 p-6 rounded-3xl bg-[#F8F9FA] border border-[#1B4332]/5">
                      <div className="w-16 h-16 rounded-2xl bg-[#1B4332] flex items-center justify-center text-white text-2xl font-bold">
                        {equipment.ownerName[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">{equipment.ownerName}</h4>
                        <p className="text-sm text-[#1B4332]/40">Member since 2023</p>
                        <div className="flex gap-3 mt-2">
                          <button className="p-2 rounded-xl bg-white border border-[#1B4332]/10 hover:bg-[#1B4332]/5 transition-colors">
                            <Phone className="w-4 h-4 text-[#1B4332]" />
                          </button>
                          <button className="p-2 rounded-xl bg-white border border-[#1B4332]/10 hover:bg-[#1B4332]/5 transition-colors">
                            <MessageSquare className="w-4 h-4 text-[#1B4332]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <Info className="w-5 h-5" />
                      Specifications
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "Fuel Type", value: "Diesel" },
                        { label: "Horsepower", value: "50 HP" },
                        { label: "Year", value: "2022" },
                        { label: "Condition", value: "Excellent" }
                      ].map((spec, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#1B4332]/5">
                          <p className="text-[10px] uppercase font-bold text-[#1B4332]/40 mb-1">{spec.label}</p>
                          <p className="text-sm font-bold">{spec.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="p-8 rounded-[2.5rem] bg-[#1B4332] text-white flex items-center justify-between shadow-xl shadow-[#1B4332]/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <h4 className="font-bold">Instant Booking Available</h4>
                  <p className="text-sm text-white/60">No waiting for owner approval</p>
                </div>
              </div>
              <CheckCircle className="w-8 h-8 text-white/20" />
            </div>
          </div>

          {/* Right: Booking Form */}
          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-[#1B4332]/5 sticky top-24"
            >
              <h3 className="text-2xl font-bold mb-8">Reserve Now</h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#1B4332]/60 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {t('date')}
                  </label>
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1B4332]/60 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {t('timeSlot')}
                    </label>
                    <select 
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20 transition-all appearance-none"
                    >
                      {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1B4332]/60 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {t('duration')}
                    </label>
                    <input 
                      type="number" 
                      min="1"
                      max="24"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value))}
                      className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20 transition-all"
                    />
                  </div>
                </div>

                {equipment.with_operator && (
                  <div className="flex items-center justify-between p-6 rounded-2xl bg-[#F8F9FA] border border-[#1B4332]/5">
                    <div>
                      <h4 className="font-bold text-sm">{t('includeOperator')}</h4>
                      <p className="text-[10px] text-[#1B4332]/40 font-bold uppercase tracking-widest">+20% Cost</p>
                    </div>
                    <button 
                      onClick={() => setIncludeOperator(!includeOperator)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        includeOperator ? "bg-[#1B4332]" : "bg-gray-200"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        includeOperator ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                )}

                <div className="pt-6 border-t border-[#1B4332]/5 space-y-4">
                  <div className="flex justify-between items-center text-sm font-bold text-[#1B4332]/60">
                    <span>Base Rental ({duration} hrs)</span>
                    <span>₹{equipment.price_per_hour * duration}</span>
                  </div>
                  {includeOperator && (
                    <div className="flex justify-between items-center text-sm font-bold text-[#1B4332]/60">
                      <span>Operator Service</span>
                      <span>₹{equipment.price_per_hour * 0.2 * duration}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-4">
                    <span className="text-xl font-bold">{t('totalPrice')}</span>
                    <span className="text-3xl font-black text-[#1B4332]">₹{totalPrice}</span>
                  </div>
                </div>

                <button 
                  onClick={handleBooking}
                  disabled={isSubmitting || isSuccess}
                  className="w-full bg-[#1B4332] text-white py-6 rounded-2xl font-bold text-lg hover:bg-[#1B4332]/90 transition-all shadow-xl shadow-[#1B4332]/20 disabled:opacity-50 relative overflow-hidden"
                >
                  <AnimatePresence mode="wait">
                    {isSuccess ? (
                      <motion.div 
                        key="success"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-6 h-6" />
                        Booking Confirmed!
                      </motion.div>
                    ) : (
                      <motion.span key="text">
                        {isSubmitting ? "Processing..." : t('confirmBooking')}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
