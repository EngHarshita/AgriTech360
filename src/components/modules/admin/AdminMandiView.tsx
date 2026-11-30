/**
 * AdminMandiView — Mandi (APMC) price records management for admins
 * Reads from the existing mandi data APIs
 */
import React, { useState, useCallback, useEffect } from 'react';
import { TrendingUp, RefreshCw, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { agriService } from '../../../api/agriService';
import type { MandiPriceItem } from '../../../types';
import { Button } from '../../common/Button';
import { Skeleton } from '../../common/Skeleton';
import { EmptyState } from '../../common/EmptyState';

export const AdminMandiView: React.FC = () => {
  const { showToast } = useToast();
  const [mandiData, setMandiData] = useState<MandiPriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadMandi = useCallback(async () => {
    setLoading(true);
    try {
      const data = await agriService.getMandiPrices();
      setMandiData(data);
    } catch (err: unknown) {
      console.error('Error fetching mandi data:', err);
      showToast('Could not load mandi price records', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadMandi(); }, [loadMandi]);

  const filtered = mandiData.filter(
    (m) =>
      m.commodity.toLowerCase().includes(search.toLowerCase()) ||
      m.market.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            <TrendingUp className="w-7 h-7 text-amber-600" /> Mandi Price Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            APMC market price data for agricultural commodities. Data sourced from data.gov.in.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadMandi} isLoading={loading} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Refresh
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search crop or market..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/[0.08] text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-amber-500 outline-none"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} variant="card" className="h-16" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<TrendingUp className="w-8 h-8 text-slate-400" />}
          title="No Mandi Records Found"
          description={search ? `No results for "${search}"` : 'No mandi price data available.'}
          actionText="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-black/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F7F6] border-b border-black/[0.06] text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-4 pl-6">Crop</th>
                  <th className="p-4">Market</th>
                  <th className="p-4">Min Price (₹/q)</th>
                  <th className="p-4">Max Price (₹/q)</th>
                  <th className="p-4">Modal Price (₹/q)</th>
                  <th className="p-4">Trend</th>
                  <th className="p-4 pr-6">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {filtered.map((m, i) => (
                  <tr key={`${m.commodity}-${m.market}-${i}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 pl-6 font-bold text-slate-900">{m.commodity}</td>
                    <td className="p-4 text-slate-600 font-medium">{m.market}</td>
                    <td className="p-4 text-slate-700 font-semibold">₹{m.minPrice?.toLocaleString() || '-'}</td>
                    <td className="p-4 text-slate-700 font-semibold">₹{m.maxPrice?.toLocaleString() || '-'}</td>
                    <td className="p-4 font-black text-slate-900">₹{m.modalPrice?.toLocaleString() || '-'}</td>
                    <td className="p-4">
                      {m.priceChange !== undefined ? (
                        <span className={`flex items-center gap-1 font-bold text-xs ${m.priceChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {m.priceChange >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                          {Math.abs(m.priceChange)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="p-4 pr-6 text-slate-500 font-medium">{m.lastUpdated || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-black/[0.05] text-xs text-slate-400 font-medium">
            Showing {filtered.length} of {mandiData.length} records
          </div>
        </div>
      )}
    </div>
  );
};
