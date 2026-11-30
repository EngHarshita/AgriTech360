/**
 * AdminSchemesView — Government scheme catalog management for admins
 */
import React, { useState, useCallback, useEffect } from 'react';
import { FileText, RefreshCw, Search, ExternalLink } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { agriService } from '../../../api/agriService';
import type { GovernmentScheme } from '../../../types';
import { Card } from '../../common/Card';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Skeleton } from '../../common/Skeleton';
import { EmptyState } from '../../common/EmptyState';

export const AdminSchemesView: React.FC = () => {
  const { showToast } = useToast();
  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await agriService.getGovernmentSchemes();
      setSchemes(data);
    } catch (err: unknown) {
      console.error('Error fetching schemes:', err);
      showToast('Could not load scheme catalog', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadSchemes(); }, [loadSchemes]);

  const filtered = schemes.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.description?.toLowerCase().includes(search.toLowerCase()) ||
      s.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            <FileText className="w-7 h-7 text-blue-600" /> Government Schemes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Central and state government agricultural subsidy schemes and Kisan Yojanas.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadSchemes} isLoading={loading} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Refresh
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search scheme, department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/[0.08] text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} variant="card" className="h-32" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-8 h-8 text-slate-400" />}
          title="No Schemes Found"
          description={search ? `No schemes match "${search}"` : 'No government schemes are currently available.'}
          actionText="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((scheme) => (
            <Card key={scheme.id} className="p-5 border border-black/[0.06] shadow-sm bg-white hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-black text-slate-900 leading-tight">{scheme.title}</h3>
                  {scheme.department && (
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">{scheme.department}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {scheme.status === 'Open' || scheme.status === 'Active Enrollment' ? (
                    <Badge variant="success" size="sm" dot>{scheme.status}</Badge>
                  ) : (
                    <Badge variant="warning" size="sm">{scheme.status}</Badge>
                  )}
                </div>
              </div>
              {scheme.description && (
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-3">{scheme.description}</p>
              )}
              <div className="flex items-center justify-between flex-wrap gap-2">
                {scheme.subsidyAmount && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    Benefit: {scheme.subsidyAmount}
                  </span>
                )}
                {scheme.officialPortalUrl && (
                  <a
                    href={scheme.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                  >
                    Apply Online <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
      <p className="text-[11px] text-slate-400 font-medium text-center">
        Showing {filtered.length} of {schemes.length} schemes
      </p>
    </div>
  );
};
