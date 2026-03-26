
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { signInWithGoogle } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Tractor, User, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function AuthPage() {
  const { profile, setRole } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [step, setStep] = useState<'login' | 'role'>('login');
  const [selectedRole, setSelectedRole] = useState<'farmer' | 'owner' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        // Check if profile exists, if not go to role selection
        // In useAuth, profile is fetched. If it's null, we need role.
        setStep('role');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRoleSelection = async () => {
    if (!selectedRole) return;
    setIsSubmitting(true);
    try {
      await setRole(selectedRole);
      navigate(selectedRole === 'farmer' ? '/map' : '/owner-dashboard');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // If already has profile, redirect
  if (profile) {
    navigate(profile.role === 'farmer' ? '/map' : '/owner-dashboard');
    return null;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20 bg-[#F8F9FA] relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-[#1B4332]/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#6B4F4F]/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white/70 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-2xl border border-white/20 relative z-10"
      >
        <AnimatePresence mode="wait">
          {step === 'login' ? (
            <motion.div 
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="text-center space-y-8"
            >
              <div className="w-20 h-20 bg-[#1B4332] rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl shadow-[#1B4332]/20">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">{t('login')}</h2>
                <p className="text-[#1B4332]/60">{t('tagline')}</p>
              </div>
              
              <button 
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-4 bg-white border border-[#1B4332]/10 py-4 rounded-2xl font-bold hover:bg-[#F8F9FA] transition-all shadow-lg shadow-[#1B4332]/5"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
                Continue with Google
              </button>
              
              <p className="text-xs text-[#1B4332]/40">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="role"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">{t('selectRole')}</h2>
                <p className="text-[#1B4332]/60">Help us personalize your experience</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'farmer', title: t('farmer'), icon: User, desc: "I want to rent equipment for my farm." },
                  { id: 'owner', title: t('equipmentOwner'), icon: Tractor, desc: "I want to list my equipment for rent." }
                ].map((role) => (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRole(role.id as any)}
                    className={cn(
                      "flex items-center gap-6 p-6 rounded-3xl border-2 transition-all text-left group",
                      selectedRole === role.id 
                        ? "bg-[#1B4332] border-[#1B4332] text-white shadow-xl shadow-[#1B4332]/20" 
                        : "bg-white border-[#1B4332]/10 hover:border-[#1B4332]/30"
                    )}
                  >
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center transition-colors",
                      selectedRole === role.id ? "bg-white/20" : "bg-[#1B4332]/5 group-hover:bg-[#1B4332]/10"
                    )}>
                      <role.icon className={cn("w-7 h-7", selectedRole === role.id ? "text-white" : "text-[#1B4332]")} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg">{role.title}</h4>
                      <p className={cn("text-sm", selectedRole === role.id ? "text-white/70" : "text-[#1B4332]/40")}>{role.desc}</p>
                    </div>
                    {selectedRole === role.id && <CheckCircle className="w-6 h-6 text-white" />}
                  </button>
                ))}
              </div>

              <button 
                onClick={handleRoleSelection}
                disabled={!selectedRole || isSubmitting}
                className="w-full bg-[#1B4332] text-white py-5 rounded-2xl font-bold hover:bg-[#1B4332]/90 transition-all shadow-xl shadow-[#1B4332]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? "Setting up..." : "Continue"}
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
