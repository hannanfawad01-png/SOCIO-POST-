import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Unlock, 
  UserX, 
  UserCheck, 
  KeyRound, 
  AlertTriangle, 
  Search, 
  Activity, 
  Terminal, 
  Users, 
  CheckCircle2, 
  RotateCcw,
  Copy,
  Check,
  RefreshCw,
  Clock
} from 'lucide-react';
import { User, ActivityLog } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

interface AdminConsoleViewProps {
  currentUser: User | null;
  onOpenAuth: () => void;
}

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  currentUser,
  onOpenAuth,
}) => {
  const isAdmin = currentUser?.role === 'admin';
  const [isPasscodeUnlocked, setIsPasscodeUnlocked] = useState(() => authService.isAdminPasscodeUnlocked());
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  // Admin tabs
  const [adminSubTab, setAdminSubTab] = useState<'users' | 'logs' | 'system'>('users');
  const [users, setUsers] = useState<User[]>(() => storageService.getUsers());
  const [logs, setLogs] = useState<ActivityLog[]>(() => storageService.getActivityLogs());
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Password Reset Modal State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [tempResetToken, setTempResetToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  // Refresh lists
  const refreshAdminData = () => {
    setUsers(storageService.getUsers());
    setLogs(storageService.getActivityLogs());
  };

  useEffect(() => {
    if (isPasscodeUnlocked) {
      refreshAdminData();
    }
  }, [isPasscodeUnlocked]);

  // Passcode verification handler
  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError(null);

    const res = authService.verifyAdminPasscode(passcodeInput);
    if (res.success) {
      setIsPasscodeUnlocked(true);
      setPasscodeInput('');
      setPasscodeError(null);
      setRemainingAttempts(null);
      refreshAdminData();
    } else {
      setPasscodeError(res.error || 'Access denied.');
      if (res.remainingAttempts !== undefined) {
        setRemainingAttempts(res.remainingAttempts);
      }
      setPasscodeInput('');
    }
  };

  const handleLockConsole = () => {
    authService.lockAdminPasscode();
    setIsPasscodeUnlocked(false);
  };

  const handleToggleBan = (user: User) => {
    if (user.role === 'admin') {
      alert('Root administrator accounts cannot be suspended.');
      return;
    }

    const nextStatus = user.status === 'banned' ? 'active' : 'banned';
    const confirmMsg = nextStatus === 'banned'
      ? `Suspend account ${user.email}? They will be immediately blocked from accessing automated dispatches.`
      : `Unban account ${user.email}? Access will be restored immediately.`;

    if (confirm(confirmMsg)) {
      storageService.updateUserStatus(user.id, nextStatus);
      refreshAdminData();
    }
  };

  const handleTriggerPasswordReset = (user: User) => {
    const res = storageService.forcePasswordReset(user.id);
    if (res.success && res.tempResetToken) {
      setEditingUser(user);
      setTempResetToken(res.tempResetToken);
      refreshAdminData();
    }
  };

  const handleCopyResetToken = () => {
    if (!tempResetToken) return;
    navigator.clipboard.writeText(tempResetToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  // If user is not logged in as root admin
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-white tracking-tight">Restricted Administrative Route</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          This management console contains sensitive multi-tenant user accounts, security tokens, and moderation controls.
          You must be authenticated with designated root administrator credentials to proceed.
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-2 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-sm shadow-indigo-600/30"
        >
          Administrator Sign In
        </button>
      </div>
    );
  }

  // If logged in as admin, but 8532 passcode is not entered yet
  if (!isPasscodeUnlocked) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center shadow-2xl space-y-5 animate-fade-in">
        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Security Passcode Verification</h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Enter administrator access passcode to decrypt user directories and management controls.
          </p>
        </div>

        {passcodeError && (
          <div className="p-3 bg-rose-950/40 border border-rose-800/50 rounded-lg text-rose-300 text-xs flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{passcodeError}</span>
          </div>
        )}

        {remainingAttempts !== null && remainingAttempts > 0 && (
          <span className="text-[11px] text-amber-400 font-mono block">
            {remainingAttempts} attempt(s) remaining before temporary lockout.
          </span>
        )}

        <form onSubmit={handleVerifyPasscode} className="space-y-4">
          <div className="flex justify-center">
            <input
              type="password"
              maxLength={8}
              required
              autoFocus
              value={passcodeInput}
              onChange={e => setPasscodeInput(e.target.value)}
              placeholder="••••"
              className="w-40 py-2.5 px-4 bg-slate-950 border border-slate-700 rounded-lg text-center font-mono text-xl tracking-[0.4em] text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:tracking-normal placeholder:text-slate-600"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(key => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (key === 'C') setPasscodeInput('');
                  else if (key === '⌫') setPasscodeInput(prev => prev.slice(0, -1));
                  else setPasscodeInput(prev => (prev.length < 6 ? prev + key : prev));
                }}
                className="py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white font-mono text-xs rounded border border-slate-800/80 transition-colors"
              >
                {key}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm shadow-indigo-600/30 flex items-center justify-center gap-1.5"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>Verify Security Passcode</span>
          </button>
        </form>
      </div>
    );
  }

  // Filter users
  const filteredUsers = users.filter(u => {
    if (!userSearchQuery.trim()) return true;
    const q = userSearchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phone && u.phone.includes(q));
  });

  // Filter logs
  const filteredLogs = logs.filter(l => {
    if (!logSearchQuery.trim()) return true;
    const q = logSearchQuery.toLowerCase();
    return l.userEmail.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.details.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Admin Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h1 className="text-lg font-bold text-white tracking-tight">Root Administrator Control Hub</h1>
            <span className="text-[10px] bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 px-2 py-0.5 rounded font-mono font-semibold">
              UNLOCKED
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Multi-tenant moderation, user credential recovery, account bans, and platform security audit logs.
          </p>
        </div>

        <button
          onClick={handleLockConsole}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
        >
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span>Lock Console</span>
        </button>
      </div>

      {/* Admin Subtabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
        <button
          onClick={() => setAdminSubTab('users')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            adminSubTab === 'users' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Directory ({users.length})</span>
        </button>

        <button
          onClick={() => setAdminSubTab('logs')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            adminSubTab === 'logs' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Audit & Activity Logs ({logs.length})</span>
        </button>

        <button
          onClick={() => setAdminSubTab('system')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
            adminSubTab === 'system' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Platform Health & Engagement</span>
        </button>
      </div>

      {/* USER MANAGEMENT TAB */}
      {adminSubTab === 'users' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white">Registered User Directory</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect accounts, manage ban/unban statuses, and trigger password reset tokens for user support.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={e => setUserSearchQuery(e.target.value)}
                placeholder="Search user name or email..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3">User & Email</th>
                  <th className="py-2.5 px-3">Role & Status</th>
                  <th className="py-2.5 px-3">Credential Security</th>
                  <th className="py-2.5 px-3">Tasks Queued</th>
                  <th className="py-2.5 px-3">Joined Date</th>
                  <th className="py-2.5 px-3 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {filteredUsers.map(user => {
                  const isUserBanned = user.status === 'banned';

                  return (
                    <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Name & Email */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200 font-sans">{user.name}</div>
                        <div className="text-[11px] text-slate-400">{user.email}</div>
                        {user.phone && <div className="text-[10px] text-slate-500">{user.phone}</div>}
                      </td>

                      {/* Role & Status */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              user.role === 'admin'
                                ? 'bg-indigo-950 text-indigo-400 border border-indigo-800/40'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {user.role}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              isUserBanned
                                ? 'bg-rose-950 text-rose-400 border border-rose-800/40'
                                : 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                            }`}
                          >
                            {user.status}
                          </span>
                        </div>
                      </td>

                      {/* Credential Status (Argon2id Encrypted with Reset Support) */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                            Argon2id Hash Protected
                          </span>
                          {user.role !== 'admin' && (
                            <button
                              onClick={() => handleTriggerPasswordReset(user)}
                              className="text-[10px] text-indigo-400 hover:text-indigo-300 underline"
                              title="Generate password reset token for account recovery"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Tasks Queued */}
                      <td className="py-3 px-3 text-slate-300">
                        {user.scheduledTasksCount || 0}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-3 text-slate-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Moderation Actions */}
                      <td className="py-3 px-3 text-right">
                        {user.role === 'admin' ? (
                          <span className="text-[10px] text-slate-500 italic">Root Protected</span>
                        ) : (
                          <button
                            onClick={() => handleToggleBan(user)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 ml-auto transition-colors ${
                              isUserBanned
                                ? 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60'
                                : 'bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60'
                            }`}
                          >
                            {isUserBanned ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Unban User</span>
                              </>
                            ) : (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Ban User</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {adminSubTab === 'logs' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white">Platform Activity & Security Audit Trail</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time log stream recording dispatches, auth attempts, accessibility triggers, and admin moderation events.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={logSearchQuery}
                onChange={e => setLogSearchQuery(e.target.value)}
                placeholder="Search action, email, or details..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
              No audit logs recorded yet. Events will appear here as users authenticate and dispatches execute.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Event Action</th>
                    <th className="py-2.5 px-3">Originator</th>
                    <th className="py-2.5 px-3">IP Address</th>
                    <th className="py-2.5 px-3">Event Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-[11px]">
                  {filteredLogs.map(log => {
                    const isError = log.status === 'error';
                    const isWarn = log.status === 'warn';

                    return (
                      <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-2 px-3 text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>

                        <td className="py-2 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              isError
                                ? 'bg-rose-950 text-rose-400'
                                : isWarn
                                ? 'bg-amber-950 text-amber-400'
                                : 'bg-indigo-950 text-indigo-300'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>

                        <td className="py-2 px-3 text-slate-300 font-sans truncate max-w-[180px]">
                          {log.userEmail}
                        </td>

                        <td className="py-2 px-3 text-slate-500">
                          {log.ip}
                        </td>

                        <td className="py-2 px-3 text-slate-300 font-sans">
                          {log.details}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SYSTEM TELEMETRY TAB */}
      {adminSubTab === 'system' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400">Total Registered Users</span>
              <div className="text-2xl font-bold text-white font-mono mt-1">{users.length}</div>
              <span className="text-[11px] text-emerald-400 mt-1 block">
                {users.filter(u => u.status === 'active').length} Active Accounts
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400">Scheduler Daemon Status</span>
              <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">Active (2.5s)</div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Server queue polling & FCM wake
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="text-xs text-slate-400">Passcode Gateway Session</span>
              <div className="text-2xl font-bold text-indigo-400 font-mono mt-1">Authenticated</div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                30-minute security lease active
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal for User Support */}
      {editingUser && tempResetToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 text-slate-200">
            <h3 className="text-sm font-bold text-white mb-1">Temporary Password Reset Token Generated</h3>
            <p className="text-xs text-slate-400 mb-4">{editingUser.email}</p>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg mb-4">
              <div className="text-[10px] text-slate-500 mb-1">Single-Use Reset Token:</div>
              <div className="font-mono text-xs text-indigo-300 break-all select-all">
                {tempResetToken}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopyResetToken}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                {copiedToken ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedToken ? 'Copied' : 'Copy Token'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingUser(null);
                  setTempResetToken(null);
                }}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
