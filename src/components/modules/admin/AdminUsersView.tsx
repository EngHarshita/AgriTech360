/**
 * AdminUsersView — Full user management (re-exports AdminDashboardView's users tab as a standalone route)
 * Uses the existing admin API: GET /api/v1/admin/users
 */
import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Ban, UserCheck, Sprout, RefreshCw } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { agriService } from '../../../api/agriService';
import type { User, UserRole } from '../../../types';
import { Card } from '../../common/Card';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Skeleton } from '../../common/Skeleton';
import { EmptyState } from '../../common/EmptyState';

export const AdminUsersView: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<UserRole | 'all'>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'active' | 'suspended' | 'all'>('all');
  const [userPage, setUserPage] = useState(1);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [selectedUserForAction, setSelectedUserForAction] = useState<User | null>(null);
  const [actionType, setActionType] = useState<'suspend' | 'restore'>('suspend');
  const [actionReason, setActionReason] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await agriService.getAdminUsers({
        page: userPage,
        limit: 15,
        search: userSearch,
        role: userRoleFilter,
        status: userStatusFilter,
      });
      setUsers(res.users);
      setTotalUsersCount(res.total);
    } catch (err: unknown) {
      console.error('Error fetching users:', err);
      showToast('Failed to load user registry', 'error');
    } finally {
      setLoading(false);
    }
  }, [userPage, userSearch, userRoleFilter, userStatusFilter, showToast]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleConfirmAction = async () => {
    if (!selectedUserForAction) return;
    if (selectedUserForAction.id === currentAdmin?.id) {
      showToast('Self-lockout prevented: You cannot suspend your own account.', 'error');
      setSelectedUserForAction(null);
      return;
    }
    setIsSubmittingAction(true);
    try {
      const newStatus = actionType === 'suspend' ? 'suspended' : 'active';
      const updated = await agriService.updateUserStatus(selectedUserForAction.id, newStatus, actionReason);
      showToast(`User ${updated.name} ${newStatus === 'suspended' ? 'suspended' : 'restored'} successfully.`, 'success');
      setSelectedUserForAction(null);
      setActionReason('');
      loadUsers();
    } catch {
      showToast('Failed to update user account status', 'error');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">User Management</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Manage registered farmer accounts, review status, and perform administrative actions.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadUsers}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-4 rounded-2xl border border-black/[0.06] shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, email, district..."
            value={userSearch}
            onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/[0.08] text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-rose-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-black/[0.06]">
            {(['all', 'farmer', 'admin'] as const).map((r) => (
              <button
                key={r}
                onClick={() => { setUserRoleFilter(r); setUserPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize cursor-pointer ${userRoleFilter === r ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-black/[0.06]">
            {(['all', 'active', 'suspended'] as const).map((s) => (
              <button
                key={s}
                onClick={() => { setUserStatusFilter(s); setUserPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize cursor-pointer ${userStatusFilter === s ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User Table */}
      {loading ? (
        <div className="p-6 space-y-3 bg-white rounded-2xl border border-black/[0.06]">
          <Skeleton variant="card" className="h-16" />
          <Skeleton variant="card" className="h-16" />
          <Skeleton variant="card" className="h-16" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="w-8 h-8 text-slate-400" />}
          title="No Users Match Query"
          description={`No account found matching "${userSearch}". Try clearing filters.`}
          actionText="Reset Filters"
          onAction={() => { setUserSearch(''); setUserRoleFilter('all'); setUserStatusFilter('all'); }}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-black/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F7F6] border-b border-black/[0.06] text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-4 pl-6">User Account</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Location / Farm</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Member Since</th>
                  <th className="p-4 pr-6 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {users.map((u) => {
                  const isSelf = u.id === currentAdmin?.id;
                  const isSuspended = u.status === 'suspended';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatar || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80'}
                            alt={u.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{u.name}</span>
                            <span className="text-[11px] text-slate-500 font-medium">{u.email}</span>
                            <span className="text-[10px] text-slate-400 block">{u.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant={u.role === 'admin' ? 'danger' : 'success'} size="sm" className="uppercase">
                          {u.role || 'farmer'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">
                          {u.location?.district ? `${u.location.district}, ${u.location.state}` : 'Location unlisted'}
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {u.farmDetails ? `${u.farmDetails.totalAcres} Acres • ${u.farmDetails.soilType || 'Farm'}` : 'Platform Administrator'}
                        </span>
                      </td>
                      <td className="p-4">
                        {isSuspended ? (
                          <Badge variant="danger" size="sm" dot>Suspended</Badge>
                        ) : (
                          <Badge variant="success" size="sm" dot>Active</Badge>
                        )}
                      </td>
                      <td className="p-4 text-slate-500 font-medium">{u.memberSince || 'Active Member'}</td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {u.role === 'farmer' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate('/admin/dashboard')}
                              className="text-[11px] text-[#0B6B53] hover:bg-[#0B6B53]/10 !py-1 !px-2"
                              leftIcon={<Sprout className="w-3 h-3" />}
                            >
                              View
                            </Button>
                          )}
                          {isSelf ? (
                            <span className="text-[11px] text-slate-400 italic font-medium px-2 py-1 bg-slate-100 rounded-md">
                              Current Session
                            </span>
                          ) : isSuspended ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => { setSelectedUserForAction(u); setActionType('restore'); }}
                              className="text-[#16A34A] border-[#16A34A]/30 hover:bg-[#16A34A]/10 text-xs"
                              leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                            >
                              Restore
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => { setSelectedUserForAction(u); setActionType('suspend'); }}
                              className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                              leftIcon={<Ban className="w-3.5 h-3.5" />}
                            >
                              Suspend
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-black/[0.05] flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total: <strong>{totalUsersCount}</strong> users</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={userPage <= 1} onClick={() => setUserPage((p) => Math.max(1, p - 1))}>
                Previous
              </Button>
              <span className="font-bold text-slate-800">Page {userPage}</span>
              <Button variant="outline" size="sm" disabled={users.length < 15} onClick={() => setUserPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend/Restore Modal */}
      {selectedUserForAction && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedUserForAction(null)}>
          <Card className="w-full max-w-md bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-black text-slate-900 mb-1">
              {actionType === 'suspend' ? '⚠️ Suspend User Account' : '✅ Restore User Account'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {actionType === 'suspend'
                ? `This will suspend ${selectedUserForAction.name}'s access to AgriTech360.`
                : `This will restore ${selectedUserForAction.name}'s access to AgriTech360.`}
            </p>
            <textarea
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              placeholder="Reason for this action (optional)..."
              className="w-full p-3 rounded-xl border border-black/[0.1] text-xs font-medium resize-none h-24 focus:ring-2 focus:ring-rose-500 outline-none mb-4"
            />
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setSelectedUserForAction(null); setActionReason(''); }}>
                Cancel
              </Button>
              <Button
                variant={actionType === 'suspend' ? 'danger' : 'primary'}
                size="sm"
                isLoading={isSubmittingAction}
                onClick={handleConfirmAction}
              >
                {actionType === 'suspend' ? 'Suspend Account' : 'Restore Account'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
