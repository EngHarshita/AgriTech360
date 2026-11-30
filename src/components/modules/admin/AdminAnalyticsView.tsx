/**
 * AdminAnalyticsView — System analytics and statistics for admins
 */
import React, { useState, useCallback, useEffect } from 'react';
import { BarChart3, Users, Layers, Database, Activity, Clock, Cpu, RefreshCw, TrendingUp, FileText, Bell } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { agriService } from '../../../api/agriService';
import type { AdminOverview } from '../../../types';
import { Card } from '../../common/Card';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Skeleton } from '../../common/Skeleton';

export const AdminAnalyticsView: React.FC = () => {
  const { showToast } = useToast();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await agriService.getAdminOverview();
      setOverview(data);
    } catch (err: unknown) {
      console.error('Error fetching analytics:', err);
      showToast('Could not load platform analytics', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadOverview(); }, [loadOverview]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-rose-600" /> Platform Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            System statistics, infrastructure telemetry, and platform health metrics.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadOverview} isLoading={loading} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Refresh
        </Button>
      </div>

      {loading || !overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} variant="card" className="h-32" />)}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border border-black/[0.06] shadow-sm bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Users</span>
                <div className="w-9 h-9 rounded-xl bg-[#0B6B53]/10 text-[#0B6B53] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{overview.totalUsers}</span>
                <span className="text-xs font-bold text-[#16A34A]">{overview.activeUsers} Active</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center justify-between pt-2 border-t border-black/[0.04]">
                <span>Farmers: <strong className="text-slate-800">{overview.totalFarmers}</strong></span>
                <span>Admins: <strong className="text-slate-800">{overview.totalAdmins}</strong></span>
              </div>
            </Card>

            <Card className="border border-black/[0.06] shadow-sm bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Suspended Accounts</span>
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{overview.suspendedUsers}</span>
                <span className="text-xs font-bold text-rose-600">Suspended</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 font-medium pt-2 border-t border-black/[0.04]">
                Compliance rate: <strong className="text-slate-800">{overview.totalUsers ? Math.round((overview.activeUsers / overview.totalUsers) * 100) : 100}%</strong>
              </div>
            </Card>

            <Card className="border border-black/[0.06] shadow-sm bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Land Registered</span>
                <div className="w-9 h-9 rounded-xl bg-[#F5B642]/10 text-[#C77914] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">{overview.totalLandAcres}</span>
                <span className="text-xs font-bold text-slate-500">Acres</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center justify-between pt-2 border-t border-black/[0.04]">
                <span>Parcels: <strong className="text-slate-800">{overview.totalParcels}</strong></span>
                <span>Cultivated: <strong className="text-slate-800">{overview.activeCultivationParcels}</strong></span>
              </div>
            </Card>

            <Card className="border border-black/[0.06] shadow-sm bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Database Status</span>
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
                  <Database className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <Badge variant={overview.databaseStatus === 'connected' ? 'success' : 'danger'} size="md">
                  MongoDB: {overview.databaseStatus}
                </Badge>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center justify-between pt-2 border-t border-black/[0.04]">
                <span>Schemes: <strong className="text-slate-800">{overview.totalSchemes}</strong></span>
                <span>APMC: <strong className="text-slate-800">{overview.totalMandiRecords}</strong></span>
              </div>
            </Card>
          </div>

          {/* Infrastructure Telemetry */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Node.js Runtime</span>
              <div className="flex items-center gap-2 mt-2">
                <Cpu className="w-5 h-5 text-[#0B6B53]" />
                <span className="text-lg font-black text-slate-900">{overview.nodeVersion}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Server host runtime</p>
            </Card>
            <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Memory Footprint</span>
              <div className="flex items-center gap-2 mt-2">
                <Activity className="w-5 h-5 text-sky-600" />
                <span className="text-lg font-black text-slate-900">{overview.memoryUsageMb} MB</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Process heap allocated by Node runtime</p>
            </Card>
            <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">System Uptime</span>
              <div className="flex items-center gap-2 mt-2">
                <Clock className="w-5 h-5 text-[#C77914]" />
                <span className="text-lg font-black text-slate-900">
                  {Math.floor(overview.systemUptimeSeconds / 3600)}h {Math.floor((overview.systemUptimeSeconds % 3600) / 60)}m
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Continuous uptime without restart</p>
            </Card>
          </div>

          {/* Summary Counts */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Government Schemes', value: overview.totalSchemes, icon: <FileText className="w-4 h-4" />, color: 'blue' },
              { label: 'APMC Records', value: overview.totalMandiRecords, icon: <TrendingUp className="w-4 h-4" />, color: 'amber' },
              { label: 'Registered Parcels', value: overview.totalParcels, icon: <Layers className="w-4 h-4" />, color: 'green' },
              { label: 'Platform Admins', value: overview.totalAdmins, icon: <Bell className="w-4 h-4" />, color: 'rose' },
            ].map(({ label, value, icon, color }) => (
              <Card key={label} className="p-4 border border-black/[0.06] shadow-sm bg-white text-center">
                <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center mb-2 ${
                  color === 'blue' ? 'bg-sky-100 text-sky-600' :
                  color === 'amber' ? 'bg-amber-100 text-amber-600' :
                  color === 'green' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-rose-100 text-rose-600'
                }`}>
                  {icon}
                </div>
                <div className="text-2xl font-black text-slate-900">{value}</div>
                <div className="text-[11px] text-slate-500 font-semibold mt-1">{label}</div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
