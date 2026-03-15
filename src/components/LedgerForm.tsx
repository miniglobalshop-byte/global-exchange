import React, { useState, useEffect } from 'react';
import { Plus, X, Calculator, TrendingUp, Key, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LedgerEntry } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface LedgerFormProps {
  onAdd: (entry: Omit<LedgerEntry, 'id' | 'no' | 'date'>) => void;
}

const LedgerForm: React.FC<LedgerFormProps> = ({ onAdd }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    tl: '',
    saleRate: '',
    buyingRate: '',
    presentRate: '',
    recipient: '',
    accessCode: '',
    userEmail: ''
  });

  const generateCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setFormData(prev => ({ ...prev, accessCode: code }));
  };

  const [calculated, setCalculated] = useState({
    bdt: 0,
    profit: 0
  });

  useEffect(() => {
    const tl = parseFloat(formData.tl) || 0;
    const sale = parseFloat(formData.saleRate) || 0;
    const buying = parseFloat(formData.buyingRate) || 0;
    const present = parseFloat(formData.presentRate) || 0;

    setCalculated({
      bdt: tl * present,
      profit: (sale - buying) * tl
    });
  }, [formData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      name: formData.name,
      tl: parseFloat(formData.tl) || 0,
      saleRate: parseFloat(formData.saleRate) || 0,
      buyingRate: parseFloat(formData.buyingRate) || 0,
      presentRate: parseFloat(formData.presentRate) || 0,
      recipient: formData.recipient,
      accessCode: formData.accessCode,
      userEmail: formData.userEmail,
      bdt: calculated.bdt,
      profit: calculated.profit
    });

    setFormData({
      name: '',
      tl: '',
      saleRate: '',
      buyingRate: '',
      presentRate: '',
      recipient: '',
      accessCode: '',
      userEmail: ''
    });
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-bold transition-all shadow-md"
      >
        <Plus size={20} />
        {t.addTransaction}
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h2 className="text-xl font-bold text-slate-900">{t.addTransaction}</h2>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.clientName}</label>
                    <input
                      required
                      type="text"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter name..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.clientEmail}</label>
                    <input
                      required
                      type="email"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.userEmail}
                      onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                      placeholder="Enter client email..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">{t.recipient}</label>
                  <input
                    required
                    type="text"
                    className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    value={formData.recipient}
                    onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                    placeholder="Enter recipient..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">{t.accessCode}</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        required
                        type="text"
                        className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all font-mono"
                        value={formData.accessCode}
                        onChange={(e) => setFormData({ ...formData, accessCode: e.target.value.toUpperCase() })}
                        placeholder="E.G. AB1234"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={generateCode}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all flex items-center gap-2 font-bold text-sm"
                    >
                      <RefreshCw size={16} />
                      {t.generateCode}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.tlAmount}</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.tl}
                      onChange={(e) => setFormData({ ...formData, tl: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.buyingRate}</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.buyingRate}
                      onChange={(e) => setFormData({ ...formData, buyingRate: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.saleRate}</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.saleRate}
                      onChange={(e) => setFormData({ ...formData, saleRate: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">{t.presentRate}</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                      value={formData.presentRate}
                      onChange={(e) => setFormData({ ...formData, presentRate: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 grid grid-cols-2 gap-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                      <Calculator size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Calculated BDT</p>
                      <p className="text-xl font-bold text-slate-900">৳{calculated.bdt.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                      <TrendingUp size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 uppercase">Estimated Profit</p>
                      <p className="text-xl font-bold text-slate-900">৳{calculated.profit.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-lg transition-all shadow-lg"
                >
                  {t.addRecord}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default LedgerForm;
