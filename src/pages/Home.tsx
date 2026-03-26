
import { motion } from 'motion/react';
import { useLanguage } from '../hooks/useLanguage';
import { Link } from 'react-router-dom';
import { Search, CheckCircle, ShieldCheck, Languages, Zap, ArrowRight, Play, Star } from 'lucide-react';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } }
};

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2000" 
            alt="Farming Landscape" 
            className="w-full h-full object-cover scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1B4332]/80 via-[#1B4332]/40 to-[#F8F9FA]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium"
          >
            <Zap className="w-4 h-4 text-yellow-400" />
            <span>The Future of Agriculture is Here</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-tight"
          >
            {t('appName')}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-white/80 mb-12 max-w-2xl mx-auto font-light"
          >
            {t('tagline')}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link 
              to="/map"
              className="group bg-white text-[#1B4332] px-10 py-5 rounded-full text-lg font-bold hover:bg-[#F8F9FA] transition-all shadow-2xl flex items-center gap-3"
            >
              {t('findEquipment')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/auth"
              className="bg-transparent border-2 border-white/30 text-white px-10 py-5 rounded-full text-lg font-bold hover:bg-white/10 transition-all backdrop-blur-sm"
            >
              {t('listEquipment')}
            </Link>
          </motion.div>
        </div>

        {/* Floating Elements */}
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 left-20 w-32 h-32 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 hidden lg:block"
        />
        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-40 right-20 w-24 h-24 bg-white/5 backdrop-blur-xl rounded-full border border-white/10 hidden lg:block"
        />
      </section>

      {/* Workflow Section */}
      <section className="py-32 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">{t('howItWorks')}</h2>
            <div className="w-24 h-1.5 bg-[#1B4332] mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-[#1B4332]/20 to-transparent -translate-y-1/2" />
            
            {[
              { icon: Search, title: t('search'), desc: "Find the right tools for your land." },
              { icon: CheckCircle, title: t('select'), desc: "Choose from verified listings." },
              { icon: Zap, title: t('book'), desc: "Secure your rental instantly." },
              { icon: Play, title: t('use'), desc: "Get to work and grow more." }
            ].map((step, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="relative z-10 text-center space-y-6"
              >
                <div className="w-24 h-24 bg-white rounded-3xl shadow-xl shadow-[#1B4332]/5 flex items-center justify-center mx-auto border border-[#1B4332]/5">
                  <step.icon className="w-10 h-10 text-[#1B4332]" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#1B4332] text-white rounded-full flex items-center justify-center font-bold text-sm">
                    0{i + 1}
                  </div>
                </div>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="text-sm text-[#1B4332]/60 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-[#1B4332] text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
              <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                Modern Tools for <br />
                <span className="text-white/40">Traditional Wisdom</span>
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { icon: Zap, title: t('smartRecs'), desc: "AI-driven equipment suggestions." },
                  { icon: ShieldCheck, title: t('verified'), desc: "Every owner is manually verified." },
                  { icon: Languages, title: t('multiLang'), desc: "Available in your local language." },
                  { icon: Star, title: t('affordable'), desc: "Competitive pricing for all farmers." }
                ].map((feature, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="space-y-4 p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                    <h4 className="text-lg font-bold">{feature.title}</h4>
                    <p className="text-sm text-white/60">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="relative">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl"
              >
                <img 
                  src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=1000" 
                  alt="Modern Tractor" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-32 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-16 text-[#1B4332]/40 uppercase tracking-widest">{t('tech')}</h2>
          <div className="flex flex-wrap justify-center gap-12 items-center opacity-60 grayscale hover:grayscale-0 transition-all">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#1B4332] rounded-lg flex items-center justify-center text-white font-bold">G</div>
              <span className="text-2xl font-bold">Google Maps</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#1B4332] rounded-lg flex items-center justify-center text-white font-bold">S</div>
              <span className="text-2xl font-bold">Sarvam AI</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#1B4332] rounded-lg flex items-center justify-center text-white font-bold">G</div>
              <span className="text-2xl font-bold">Gemini AI</span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">{t('testimonials')}</h2>
            <div className="w-24 h-1.5 bg-[#1B4332] mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Rajesh K.", role: "Farmer, Mandya", text: "Kisan Yantra has changed the way I farm. I can now rent a harvester in minutes!" },
              { name: "Sunita M.", role: "Owner, Belagavi", text: "Listing my tractor was so easy. I'm now earning extra income every month." },
              { name: "Amit S.", role: "Farmer, Tumakuru", text: "The multi-language support is amazing. I can use the app in Kannada without any issues." }
            ].map((t, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="p-10 rounded-3xl bg-[#F8F9FA] border border-[#1B4332]/5 space-y-6"
              >
                <div className="flex gap-1 text-yellow-400">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-lg italic text-[#1B4332]/80">"{t.text}"</p>
                <div>
                  <h4 className="font-bold">{t.name}</h4>
                  <p className="text-sm text-[#1B4332]/40">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-[#1B4332] relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-12 leading-tight">
            Ready to Transform <br /> Your Farming?
          </h2>
          <Link 
            to="/auth"
            className="inline-block bg-white text-[#1B4332] px-12 py-6 rounded-full text-xl font-bold hover:scale-105 transition-transform shadow-2xl"
          >
            Get Started Now
          </Link>
        </div>
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
      </section>
    </div>
  );
}
