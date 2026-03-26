
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';
import { Booking, Equipment } from '../types';
import { INITIAL_EQUIPMENT } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, MapPin, Star, XCircle, CheckCircle, Clock4, ArrowRight, Tractor, User, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';

export default function FarmerDashboard() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const q = query(
      collection(db, 'bookings'),
      where('farmerId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bookings", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  const handleCancel = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status: 'cancelled' });
    } catch (error) {
      console.error(error);
    }
  };

  const activeBookings = bookings.filter(b => b.status !== 'cancelled');
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled');

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome back, {profile?.displayName}!</h1>
            <p className="text-[#1B4332]/60 font-medium">Manage your farm operations and equipment rentals.</p>
          </div>
          <div className="flex gap-4">
            <div className="p-4 bg-white rounded-3xl shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5 text-center min-w-[120px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B4332]/40 mb-1">Active</p>
              <p className="text-2xl font-black text-[#1B4332]">{activeBookings.length}</p>
            </div>
            <div className="p-4 bg-white rounded-3xl shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5 text-center min-w-[120px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B4332]/40 mb-1">Total</p>
              <p className="text-2xl font-black text-[#1B4332]">{bookings.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content: Bookings */}
          <div className="lg:col-span-2 space-y-12">
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-[#1B4332]" />
                  {t('activeBookings')}
                </h2>
              </div>

              {loading ? (
                <div className="h-64 flex items-center justify-center bg-white rounded-[2.5rem] border border-[#1B4332]/5">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1B4332]"></div>
                </div>
              ) : activeBookings.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-[2.5rem] border border-[#1B4332]/5 space-y-6">
                  <div className="w-20 h-20 bg-[#1B4332]/5 rounded-full flex items-center justify-center mx-auto">
                    <Tractor className="w-10 h-10 text-[#1B4332]/20" />
                  </div>
                  <p className="text-[#1B4332]/40 font-bold">No active bookings found.</p>
                  <button onClick={() => window.location.href = '/map'} className="text-[#1B4332] font-bold underline">Find Equipment</button>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeBookings.map(booking => (
                    <motion.div 
                      layout
                      key={booking.id}
                      className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5 group hover:shadow-2xl transition-all"
                    >
                      <div className="flex flex-col md:flex-row justify-between gap-8">
                        <div className="flex gap-6">
                          <div className="w-20 h-20 bg-[#1B4332]/5 rounded-3xl flex items-center justify-center text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white transition-colors">
                            <Tractor className="w-10 h-10" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                booking.status === 'confirmed' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                              )}>
                                {booking.status}
                              </span>
                              <span className="text-xs text-[#1B4332]/40 font-bold">#{booking.id.slice(-6)}</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">{booking.equipmentName}</h3>
                            <div className="flex flex-wrap gap-4 text-sm text-[#1B4332]/60 font-medium">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                {booking.date}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                {booking.timeSlot} ({booking.duration} hrs)
                              </div>
                              <div className="flex items-center gap-1.5">
                                <User className="w-4 h-4" />
                                {t('owner')}: Owner ID {booking.ownerId.slice(-4)}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col justify-between items-end gap-4">
                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B4332]/40 mb-1">{t('totalPrice')}</p>
                            <p className="text-3xl font-black text-[#1B4332]">₹{booking.totalPrice}</p>
                          </div>
                          <div className="flex gap-3">
                            <button className="p-3 rounded-2xl bg-[#F8F9FA] border border-[#1B4332]/5 hover:bg-[#1B4332]/5 transition-colors">
                              <MessageSquare className="w-5 h-5 text-[#1B4332]" />
                            </button>
                            <button 
                              onClick={() => handleCancel(booking.id)}
                              className="px-6 py-3 rounded-2xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100 transition-colors flex items-center gap-2"
                            >
                              <XCircle className="w-4 h-4" />
                              {t('cancel')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 text-[#1B4332]/40">
                <Clock4 className="w-6 h-6" />
                {t('bookingHistory')}
              </h2>
              <div className="space-y-4">
                {cancelledBookings.map(booking => (
                  <div key={booking.id} className="bg-white/50 p-6 rounded-3xl border border-[#1B4332]/5 flex justify-between items-center opacity-60">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center">
                        <Tractor className="w-6 h-6 text-gray-400" />
                      </div>
                      <div>
                        <h4 className="font-bold">{booking.equipmentName}</h4>
                        <p className="text-xs text-gray-500">{booking.date} • {booking.timeSlot}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest">Cancelled</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar: Recommendations & Stats */}
          <div className="space-y-12">
            <section className="bg-[#1B4332] p-10 rounded-[2.5rem] text-white shadow-2xl shadow-[#1B4332]/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
              <div className="relative z-10 space-y-6">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-400" />
                </div>
                <h3 className="text-2xl font-bold leading-tight">Smart Recommendations</h3>
                <p className="text-white/60 text-sm">Based on your farm size and crop type, we recommend renting a 50HP Tractor for next week's ploughing.</p>
                <button className="w-full bg-white text-[#1B4332] py-4 rounded-2xl font-bold text-sm hover:scale-105 transition-transform flex items-center justify-center gap-2">
                  View Recommendations
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-xl font-bold px-2">Nearby Equipment</h3>
              <div className="space-y-4">
                {INITIAL_EQUIPMENT.slice(0, 3).map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-3xl border border-[#1B4332]/5 flex gap-4 hover:shadow-lg transition-all cursor-pointer">
                    <div className="w-16 h-16 bg-[#1B4332]/5 rounded-2xl flex items-center justify-center text-[#1B4332]">
                      <Tractor className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm">{item.name}</h4>
                      <div className="flex items-center gap-1 text-yellow-500 mb-1">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-bold">{item.rating}</span>
                      </div>
                      <p className="text-sm font-black text-[#1B4332]">₹{item.price_per_hour}/hr</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => window.location.href = '/map'} className="w-full py-4 rounded-2xl border border-[#1B4332]/10 text-[#1B4332] font-bold text-sm hover:bg-[#1B4332]/5 transition-colors">
                View All on Map
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
