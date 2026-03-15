import React, { useState } from 'react';
import { auth, googleProvider, db } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, Mail, ShieldCheck, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface AuthProps {
  onAuthenticated: (user: any) => void;
}

export const Login: React.FC<AuthProps> = ({ onAuthenticated }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Create new user profile
        const role = user.email === 'miniglobalshop@gmail.com' ? 'admin' : 'customer';
        await setDoc(userRef, {
          email: user.email,
          displayName: user.displayName,
          role: role,
          isVerified: false,
          createdAt: new Date().toISOString()
        });
      }

      onAuthenticated(user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative">
      <div className="absolute top-8 right-8">
        <LanguageSwitcher />
      </div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-900 text-white rounded-2xl shadow-xl mb-6">
          <ShieldCheck size={32} />
        </div>
        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">Global Exchange</h1>
        <p className="text-slate-500 font-medium mb-8">{t.loginSubtitle}</p>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-bold flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white hover:bg-slate-50 text-slate-900 font-bold py-4 rounded-xl border-2 border-slate-200 transition-all flex items-center justify-center gap-3 shadow-sm group disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              {t.loginButton}
            </>
          )}
        </button>

        <p className="mt-8 text-slate-400 text-xs font-bold uppercase tracking-widest">
          &copy; 2026 Global Exchange {t.security}
        </p>
      </motion.div>
    </div>
  );
};

export const Verify: React.FC<{ user: any; onVerified: () => void }> = ({ user, onVerified }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { t } = useLanguage();

  const generateAndSendOTP = async () => {
    setLoading(true);
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { otp: code });
      
      // Simulate email sending
      console.log(`[SIMULATED EMAIL] To: ${user.email}, Code: ${code}`);
      setSent(true);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();

      if (userData?.otp === otp) {
        await updateDoc(userRef, { isVerified: true, otp: null });
        onVerified();
      } else {
        setError(t.wrongCode);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative">
      <div className="absolute top-8 right-8">
        <LanguageSwitcher />
      </div>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl mb-4">
            <Mail size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{t.verifyTitle}</h2>
          <p className="text-slate-500 font-medium">{t.verifySubtitle}</p>
        </div>

        {!sent ? (
          <button
            onClick={generateAndSendOTP}
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {loading ? t.sending : t.sendCode}
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        ) : (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-emerald-700 text-sm font-bold flex items-center gap-2 mb-4">
              <CheckCircle2 size={18} />
              <span>{t.codeSent}</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">{t.verifyTitle}</label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-center text-3xl font-black tracking-[0.5em] focus:ring-2 focus:ring-slate-900 outline-none transition-all"
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-bold flex items-center gap-2">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? t.verifying : t.verifyButton}
            </button>

            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full text-slate-400 hover:text-slate-600 font-bold text-sm transition-colors"
            >
              {t.resendCode}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
