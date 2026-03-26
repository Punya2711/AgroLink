
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc, orderBy } from 'firebase/firestore';
import { Equipment, Booking } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Tractor, MapPin, Star, Trash2, Edit2, CheckCircle, XCircle, DollarSign, TrendingUp, Users, Calendar, Clock, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';

export default function OwnerDashboard() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'Tractor',
    price_per_hour: 500,
    with_operator: true,
  });

  useEffect(() => {
    if (!profile) return;

    const eqQuery = query(collection(db, 'equipment'), where('ownerId', '==', profile.uid));
    const bkQuery = query(collection(db, 'bookings'), where('ownerId', '==', profile.uid), orderBy('createdAt', 'desc'));

    const unsubEq = onSnapshot(eqQuery, (snapshot) => {
      setEquipment(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Equipment)));
    });

    const unsubBk = onSnapshot(bkQuery, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking)));
      setLoading(false);
    });

    return () => { unsubEq(); unsubBk(); };
  }, [profile]);

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await addDoc(collection(db, 'equipment'), {
        ...formData,
        ownerId: profile.uid,
        ownerName: profile.displayName,
        location: { lat: 12.9716, lng: 77.5946 }, // Default for now
        rating: 5.0,
        reviews: 0,
        availability: 'Available'
      });
      setIsAdding(false);
      setFormData({ name: '', type: 'Tractor', price_per_hour: 500, with_operator: true });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'equipment', id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleBookingStatus = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
    } catch (error) {
      console.error(error);
    }
  };

  const totalEarnings = bookings.filter(b => b.status === 'confirmed').reduce((acc, b) => acc + b.totalPrice, 0);

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Owner Dashboard</h1>
            <p className="text-[#1B4332]/60 font-medium">Manage your fleet and maximize your earnings.</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-[#1B4332] text-white px-8 py-4 rounded-2xl font-bold hover:bg-[#1B4332]/90 transition-all shadow-xl shadow-[#1B4332]/20 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {t('addEquipment')}
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {[
            { label: t('earnings'), value: `₹${totalEarnings}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-100" },
            { label: "Total Bookings", value: bookings.length, icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-100" },
            { label: "Fleet Size", value: equipment.length, icon: Tractor, color: "text-[#1B4332]", bg: "bg-[#1B4332]/10" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5 flex items-center justify-between"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B4332]/40 mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-[#1B4332]">{stat.value}</p>
              </div>
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", stat.bg)}>
                <stat.icon className={cn("w-7 h-7", stat.color)} />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content: Listings & Bookings */}
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <Tractor className="w-6 h-6 text-[#1B4332]" />
                {t('manageListings')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {equipment.map(item => (
                  <motion.div 
                    key={item.id}
                    className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5 group hover:shadow-2xl transition-all"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-16 h-16 bg-[#1B4332]/5 rounded-2xl flex items-center justify-center text-[#1B4332]">
                        <Tractor className="w-8 h-8" />
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 rounded-xl bg-gray-50 text-gray-400 hover:text-[#1B4332] transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <h4 className="text-xl font-bold mb-2">{item.name}</h4>
                    <div className="flex items-center gap-4 text-sm text-[#1B4332]/40 font-bold mb-6">
                      <span className="uppercase tracking-widest">{item.type}</span>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{item.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-[#1B4332]/5">
                      <p className="text-2xl font-black text-[#1B4332]">₹{item.price_per_hour}<span className="text-xs font-normal opacity-40">/hr</span></p>
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest">{item.availability}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-[#1B4332]" />
                Incoming Bookings
              </h2>
              <div className="space-y-6">
                {bookings.map(booking => (
                  <div key={booking.id} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-[#1B4332]/5 border border-[#1B4332]/5">
                    <div className="flex flex-col md:flex-row justify-between gap-8">
                      <div className="flex gap-6">
                        <div className="w-16 h-16 bg-[#1B4332]/5 rounded-2xl flex items-center justify-center text-[#1B4332]">
                          <Users className="w-8 h-8" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                              booking.status === 'confirmed' ? "bg-green-100 text-green-700" : booking.status === 'cancelled' ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                            )}>
                              {booking.status}
                            </span>
                            <span className="text-xs text-[#1B4332]/40 font-bold">#{booking.id.slice(-6)}</span>
                          </div>
                          <h3 className="text-xl font-bold mb-2">{booking.equipmentName}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-[#1B4332]/60 font-medium">
                            <div className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{booking.date}</div>
                            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{booking.timeSlot} ({booking.duration} hrs)</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col justify-between items-end gap-4">
                        <div className="text-right">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#1B4332]/40 mb-1">Payout</p>
                          <p className="text-3xl font-black text-[#1B4332]">₹{booking.totalPrice}</p>
                        </div>
                        {booking.status === 'pending' && (
                          <div className="flex gap-3">
                            <button onClick={() => handleBookingStatus(booking.id, 'cancelled')} className="p-3 rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"><XCircle className="w-5 h-5" /></button>
                            <button onClick={() => handleBookingStatus(booking.id, 'confirmed')} className="p-3 rounded-2xl bg-green-50 text-green-600 hover:bg-green-100 transition-colors"><CheckCircle className="w-5 h-5" /></button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar: Add Equipment Modal Placeholder */}
          <div className="space-y-12">
            <section className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-[#1B4332]/5">
              <h3 className="text-2xl font-bold mb-8">Quick Stats</h3>
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span>Utilization Rate</span>
                    <span>78%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="w-[78%] h-full bg-[#1B4332]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span>Customer Satisfaction</span>
                    <span>4.9/5.0</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="w-[98%] h-full bg-yellow-400" />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Add Equipment Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-[#1B4332]/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white p-10 rounded-[3rem] shadow-2xl"
            >
              <h3 className="text-3xl font-bold mb-8">{t('addEquipment')}</h3>
              <form onSubmit={handleAddEquipment} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#1B4332]/60">{t('equipmentName')}</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20"
                    placeholder="e.g. Mahindra 575 DI"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1B4332]/60">{t('equipmentType')}</label>
                    <select 
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20 appearance-none"
                    >
                      {['Tractor', 'Harvester', 'Sprayer', 'Rotavator', 'Plough', 'Seeder'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1B4332]/60">{t('pricePerHour')}</label>
                    <input 
                      type="number" 
                      required
                      value={formData.price_per_hour}
                      onChange={(e) => setFormData({...formData, price_per_hour: parseInt(e.target.value)})}
                      className="w-full p-4 bg-[#F8F9FA] border-none rounded-2xl font-bold focus:ring-2 focus:ring-[#1B4332]/20"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between p-6 rounded-2xl bg-[#F8F9FA] border border-[#1B4332]/5">
                  <span className="font-bold text-sm">{t('includeOperator')}</span>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, with_operator: !formData.with_operator})}
                    className={cn(
                      "w-12 h-6 rounded-full transition-all relative",
                      formData.with_operator ? "bg-[#1B4332]" : "bg-gray-200"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      formData.with_operator ? "left-7" : "left-1"
                    )} />
                  </button>
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 rounded-2xl font-bold text-[#1B4332]/40 hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 bg-[#1B4332] text-white py-4 rounded-2xl font-bold hover:bg-[#1B4332]/90 transition-all shadow-xl shadow-[#1B4332]/20">{t('save')}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
