import React, { useState } from 'react';
import { Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { LedgerEntry } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface LedgerTableProps {
  entries: LedgerEntry[];
  showProfit?: boolean;
}

const LedgerTable: React.FC<LedgerTableProps> = ({ entries, showProfit = true }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useLanguage();

  const filteredEntries = entries.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.accessCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-lg font-bold text-slate-900">{t.financialLedger}</h2>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder={t.tableSearchPlaceholder}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1100px]">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
              <th className="px-6 py-4 border-b border-slate-100">{t.no}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.name}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.accessCode}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.tl}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.saleRate}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.presentRate}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.bdt}</th>
              <th className="px-6 py-4 border-b border-slate-100">{t.recipient}</th>
              {showProfit && <th className="px-6 py-4 border-b border-slate-100 text-right">{t.profit}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEntries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-slate-400">#{entry.no}</td>
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{entry.name}</td>
                <td className="px-6 py-4 text-sm font-mono text-slate-500">
                  <span className="bg-slate-100 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                    {entry.accessCode}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-mono">₺{entry.tl.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{entry.saleRate.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{entry.presentRate.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm font-bold text-blue-600">৳{entry.bdt.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{entry.recipient}</td>
                {showProfit && <td className="px-6 py-4 text-sm font-bold text-emerald-600 text-right">৳{entry.profit.toLocaleString()}</td>}
              </tr>
            ))}
            {filteredEntries.length === 0 && (
              <tr>
                <td colSpan={showProfit ? 9 : 8} className="px-6 py-12 text-center text-slate-400 italic">
                  {t.noRecords}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs font-bold text-slate-500">
        <span>Total Records: {filteredEntries.length}</span>
        <div className="flex gap-2">
          <button className="p-1 hover:bg-white rounded border border-slate-200 transition-all">
            <ChevronLeft size={16} />
          </button>
          <button className="p-1 hover:bg-white rounded border border-slate-200 transition-all">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LedgerTable;
