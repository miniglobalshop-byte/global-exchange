import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LedgerSummary from './components/LedgerSummary';
import LedgerForm from './components/LedgerForm';
import LedgerTable from './components/LedgerTable';
import { Login, Verify } from './components/Auth';
import { LedgerEntry, UserProfile } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, User, Search, LogOut, ShieldCheck, Mail, TrendingUp, Loader2 } from 'lucide-react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot, collection, query, where, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { useLanguage } from './contexts/LanguageContext';
import { LanguageSwitcher } from './components/LanguageSwitcher';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ledger');
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const { t } = useLanguage();

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Profile Listener
  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        setProfile({ uid: user.uid, ...snap.data() } as UserProfile);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  // Data Listener
  useEffect(() => {
    if (!profile || !profile.isVerified) return;

    let q;
    if (profile.role === 'admin') {
      q = collection(db, 'transactions');
    } else {
      q = query(collection(db, 'transactions'), where('userEmail', '==', profile.email));
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate?.()?.toISOString() || new Date().toISOString()
      })) as LedgerEntry[];
      
      // Sort by date descending
      setEntries(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    });

    return () => unsubscribe();
  }, [profile]);

  const summary = useMemo(() => {
    const totalProfit = entries.reduce((sum, e) => sum + e.profit, 0);
    const totalBDT = entries.reduce((sum, e) => sum + e.bdt, 0);
    return { totalProfit, totalBDT };
  }, [entries]);

  const handleAddEntry = async (newEntry: Omit<LedgerEntry, 'id' | 'no' | 'date'>) => {
    try {
      await addDoc(collection(db, 'transactions'), {
        ...newEntry,
        no: entries.length + 1,
        date: serverTimestamp()
      });
    } catch (err) {
      console.error('Error adding transaction:', err);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-slate-900" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Login onAuthenticated={setUser} />;
  }

  if (profile && !profile.isVerified) {
    return <Verify user={user} onVerified={() => {}} />;
  }

  if (!profile) return null;

  const isAdmin = profile.role === 'admin';

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {isAdmin && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />}
      
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-20 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 px-8 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter">
              {isAdmin ? t[activeTab as keyof typeof t] || activeTab : t.myDashboard}
            </h2>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.live}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <LanguageSwitcher />
            
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-2">
                <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">{profile.displayName}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{profile.role}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                title={t.logout}
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {(activeTab === 'ledger' || !isAdmin) && (
              <motion.div
                key="ledger"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-1">
                      {isAdmin ? t.financialLedger : t.myTransactions}
                    </h1>
                    <p className="text-slate-500 font-medium">
                      {isAdmin ? t.ledgerDescription : t.customerDescription}
                    </p>
                  </div>
                  {isAdmin && <LedgerForm onAdd={handleAddEntry} />}
                </div>

                <LedgerSummary 
                  totalProfit={summary.totalProfit}
                  totalBDT={summary.totalBDT}
                  showProfit={isAdmin}
                />

                <LedgerTable entries={entries} showProfit={isAdmin} />
              </motion.div>
            )}

            {isAdmin && activeTab === 'clients' && (
              <motion.div
                key="clients"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col items-center justify-center py-32 text-center"
              >
                <div className="bg-white p-8 rounded-full border border-slate-200 shadow-sm mb-6">
                  <User size={48} className="text-slate-900" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">{t.clientDirectory}</h2>
                <p className="text-slate-500 max-w-md font-medium">
                  {t.clientDirDesc}
                </p>
              </motion.div>
            )}

            {isAdmin && activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-8">{t.systemConfig}</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 uppercase tracking-tight">{t.exchangeRates}</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-sm font-bold text-slate-600 uppercase">{t.usdToBdt}</span>
                        <input type="number" defaultValue="110.50" className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-right w-28 font-mono text-sm" />
                      </div>
                      <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-sm font-bold text-slate-600 uppercase">{t.tryToBdt}</span>
                        <input type="number" defaultValue="3.42" className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-right w-28 font-mono text-sm" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
