/**
 * AdminAlertsView — View and manage platform alerts and announcements
 * Shows existing alerts from AgriContext (read-only audit of system alerts)
 */
import React from 'react';
import { Bell, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useAgri } from '../../../context/AgriContext';
import { useToast } from '../../../context/ToastContext';
import { Badge } from '../../common/Badge';
import { Card } from '../../common/Card';
import { EmptyState } from '../../common/EmptyState';

export const AdminAlertsView: React.FC = () => {
  const { alerts, markAlertAsRead, unreadAlertCount } = useAgri();
  const { showToast } = useToast();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
            <Bell className="w-7 h-7 text-rose-600" /> Alerts & Announcements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Platform-wide system alerts, weather advisories, and farmer notifications.
          </p>
        </div>
        {unreadAlertCount > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="danger" size="sm">{unreadAlertCount} unread</Badge>
            <button
              onClick={() => {
                alerts.forEach((a) => markAlertAsRead(a.id));
                showToast('All alerts marked as read', 'info');
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer underline"
            >
              Mark all read
            </button>
          </div>
        )}
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-8 h-8 text-slate-400" />}
          title="No Active Alerts"
          description="No platform alerts or advisories are currently active."
        />
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`p-4 border flex items-start gap-4 transition-all ${
                !alert.read
                  ? 'bg-white border-rose-200/60 shadow-sm'
                  : 'bg-slate-50/70 border-black/[0.06]'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {alert.type === 'danger' && <AlertTriangle className="w-5 h-5 text-rose-600" />}
                {alert.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                {alert.type === 'info' && <Info className="w-5 h-5 text-sky-500" />}
                {alert.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{alert.title}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    {!alert.read && <Badge variant="danger" size="sm" dot>New</Badge>}
                    <span className="text-[11px] text-slate-400 font-medium">{alert.timestamp}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alert.message}</p>
                {alert.category && (
                  <span className="text-[11px] text-slate-400 mt-1 block capitalize">Category: {alert.category}</span>
                )}
              </div>
              {!alert.read && (
                <button
                  onClick={() => markAlertAsRead(alert.id)}
                  className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Mark as read"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
