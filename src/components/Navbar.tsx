
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../firebase';
import { Globe, User, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { user, profile } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleLanguage = () => {
    const langs: ('en' | 'kn' | 'hi')[] = ['en', 'kn', 'hi'];
    const nextIndex = (langs.indexOf(language) + 1) % langs.length;
    setLanguage(langs[nextIndex]);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#1B4332]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-2">
            <motion.div 
              whileHover={{ rotate: 10 }}
              className="w-10 h-10 bg-[#1B4332] rounded-xl flex items-center justify-center text-white font-bold text-xl"
            >
              KY
            </motion.div>
            <span className="text-2xl font-bold tracking-tight text-[#1B4332]">{t('appName')}</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {profile?.role === 'farmer' && (
              <>
                <Link to="/map" className="text-sm font-medium hover:text-[#6B4F4F] transition-colors">{t('findEquipment')}</Link>
                <Link to="/farmer-dashboard" className="text-sm font-medium hover:text-[#6B4F4F] transition-colors">{t('farmer')}</Link>
              </>
            )}
            {profile?.role === 'owner' && (
              <Link to="/owner-dashboard" className="text-sm font-medium hover:text-[#6B4F4F] transition-colors">{t('equipmentOwner')}</Link>
            )}
            
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#1B4332]/20 hover:bg-[#1B4332]/5 transition-colors text-sm font-medium"
            >
              <Globe className="w-4 h-4" />
              {language.toUpperCase()}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-[#1B4332]/20" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#1B4332]/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-[#1B4332]" />
                    </div>
                  )}
                  <span className="text-sm font-medium">{profile?.displayName || user.displayName}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-red-50 text-red-600 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link 
                to="/auth"
                className="bg-[#1B4332] text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-[#1B4332]/90 transition-all shadow-lg shadow-[#1B4332]/20"
              >
                {t('login')}
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-4">
            <button onClick={toggleLanguage} className="p-2 rounded-full border border-[#1B4332]/20">
              <Globe className="w-5 h-5" />
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-[#1B4332]/10 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {profile?.role === 'farmer' && (
                <>
                  <Link to="/map" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>{t('findEquipment')}</Link>
                  <Link to="/farmer-dashboard" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>{t('farmer')}</Link>
                </>
              )}
              {profile?.role === 'owner' && (
                <Link to="/owner-dashboard" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>{t('equipmentOwner')}</Link>
              )}
              {user ? (
                <button 
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="w-full text-left text-lg font-medium text-red-600"
                >
                  {t('logout' as any) || 'Logout'}
                </button>
              ) : (
                <Link to="/auth" className="block text-lg font-medium text-[#1B4332]" onClick={() => setIsMenuOpen(false)}>{t('login')}</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
