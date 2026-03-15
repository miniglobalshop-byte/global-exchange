import React from 'react';
import { TrendingUp, ArrowRightLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

interface LedgerSummaryProps {
  totalProfit: number;
  totalBDT: number;
  showProfit?: boolean;
}

const LedgerSummary: React.FC<LedgerSummaryProps> = ({ totalProfit, totalBDT, showProfit = true }) => {
  const { t } = useLanguage();

  return (
    <div className={`grid grid-cols-1 ${showProfit ? 'md:grid-cols-2' : ''} gap-6 mb-8`}>
      {showProfit && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-5"
        >
          <div className="bg-emerald-50 p-4 rounded-full">
            <TrendingUp className="text-emerald-600" size={28} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{t.totalProfit}</p>
            <h3 className="text-3xl font-bold text-slate-900">৳{totalProfit.toLocaleString()}</h3>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-5"
      >
        <div className="bg-blue-50 p-4 rounded-full">
          <ArrowRightLeft className="text-blue-600" size={28} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{t.totalBDT}</p>
          <h3 className="text-3xl font-bold text-slate-900">৳{totalBDT.toLocaleString()}</h3>
        </div>
      </motion.div>
    </div>
  );
};

export default LedgerSummary;
