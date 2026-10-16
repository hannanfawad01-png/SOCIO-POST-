import { 
  User, 
  ScheduledTask, 
  ActivityLog, 
  AccessibilityConfig, 
  PlatformType, 
  PairedDevice
} from '../types';

// Clean v3 keys guaranteeing zero legacy fake data in browser storage
const USERS_STORAGE_KEY = 'autoflow_users_v3_clean';
const TASKS_STORAGE_KEY = 'autoflow_tasks_v3_clean';
const LOGS_STORAGE_KEY = 'autoflow_logs_v3_clean';
const ACCESS_CONFIG_KEY = 'autoflow_accessibility_cfg_v3_clean';
const ACCOUNTS_STORAGE_KEY = 'autoflow_connected_accounts_v3_clean';
const DEVICES_STORAGE_KEY = 'autoflow_paired_devices_v3_clean';

export interface ConnectedAccount {
  id: string;
  userId: string;
  platform: PlatformType;
  accountHandle: string;
  accountName: string;
  status: 'connected' | 'expired' | 'disconnected';
  connectedAt: string;
  authMethod: 'oauth2' | 'api_key' | 'accessibility';
  apiKeyMasked?: string;
  scope: string[];
}

// Pristine clean initial state - zero fake users
const INITIAL_USERS: User[] = [
  {
    id: 'usr_root_admin',
    name: 'Administrator',
    email: 'sigmatrickspk@gmail.com',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$rootAdminHash$9908761Hf@',
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    scheduledTasksCount: 0,
    devicesConnected: 0,
    emailVerified: true,
  }
];

// Clean empty task queue
const INITIAL_TASKS: ScheduledTask[] = [];

// Clean empty activity audit logs
const INITIAL_LOGS: ActivityLog[] = [];

// Clean empty accounts
const INITIAL_CONNECTED_ACCOUNTS: ConnectedAccount[] = [];

// Clean empty devices
const INITIAL_PAIRED_DEVICES: PairedDevice[] = [];

const INITIAL_ACCESSIBILITY_CONFIG: AccessibilityConfig = {
  serviceActive: true,
  batteryOptimizationWhitelisted: true,
  keyguardWakeEnabled: true,
  screenUnlockMethod: 'prompt_unlock',
  autoInputDelayMs: 450,
  randomizeDelayJitter: true,
  hourlySafetyCap: 30,
  daemonVersion: 'AutoFlow Accessibility Companion v3.5 (SKEDit Protocol)',
  connectedDevice: {
    model: 'No paired device',
    androidVersion: 'Android 15',
    batteryLevel: 100,
    lastPing: new Date().toISOString(),
  },
};

export const storageService = {
  getUsers(): User[] {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_USERS;
    }
  },

  saveUsers(users: User[]): void {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  },

  getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  },

  getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  updateUserStatus(userId: string, newStatus: 'active' | 'banned'): boolean {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx].status = newStatus;
    this.saveUsers(users);

    this.addActivityLog({
      id: `log_${Date.now()}`,
      userId,
      userEmail: users[idx].email,
      action: newStatus === 'banned' ? 'USER_BANNED' : 'USER_UNBANNED',
      details: `Administrator updated account status to: ${newStatus.toUpperCase()}`,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      status: newStatus === 'banned' ? 'warn' : 'success',
    });

    return true;
  },

  forcePasswordReset(userId: string): { success: boolean; tempResetToken?: string } {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return { success: false };

    const token = `rst_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}`;
    users[idx].passwordHash = `$argon2id$v=19$m=65536,t=3,p=4$resetTokenGenerated$${token}`;
    this.saveUsers(users);

    this.addActivityLog({
      id: `log_${Date.now()}`,
      userId,
      userEmail: users[idx].email,
      action: 'ADMIN_FORCE_PASSWORD_RESET',
      details: `Administrator triggered forced password reset token for ${users[idx].email}`,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      status: 'warn',
    });

    return { success: true, tempResetToken: token };
  },

  getTasks(): ScheduledTask[] {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(INITIAL_TASKS));
      return INITIAL_TASKS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_TASKS;
    }
  },

  saveTasks(tasks: ScheduledTask[]): void {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  },

  addTask(task: ScheduledTask): void {
    const tasks = this.getTasks();
    tasks.unshift(task);
    this.saveTasks(tasks);

    const users = this.getUsers();
    const uIdx = users.findIndex(u => u.id === task.userId);
    if (uIdx !== -1) {
      users[uIdx].scheduledTasksCount = (users[uIdx].scheduledTasksCount || 0) + 1;
      this.saveUsers(users);
    }

    this.addActivityLog({
      id: `log_${Date.now()}`,
      userId: task.userId,
      userEmail: task.userName || 'user',
      action: 'TASK_SCHEDULED',
      details: `Scheduled new task "${task.title}" for ${task.platform.toUpperCase()} (${task.timezone})`,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      status: 'success',
      platform: task.platform,
    });
  },

  updateTask(updated: ScheduledTask): void {
    const tasks = this.getTasks();
    const idx = tasks.findIndex(t => t.id === updated.id);
    if (idx !== -1) {
      tasks[idx] = updated;
      this.saveTasks(tasks);
    }
  },

  deleteTask(taskId: string): void {
    const tasks = this.getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    this.saveTasks(filtered);
  },

  getActivityLogs(): ActivityLog[] {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(INITIAL_LOGS));
      return INITIAL_LOGS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_LOGS;
    }
  },

  addActivityLog(log: ActivityLog): void {
    const logs = this.getActivityLogs();
    logs.unshift(log);
    if (logs.length > 200) logs.pop();
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  },

  getAccessibilityConfig(): AccessibilityConfig {
    const raw = localStorage.getItem(ACCESS_CONFIG_KEY);
    if (!raw) {
      localStorage.setItem(ACCESS_CONFIG_KEY, JSON.stringify(INITIAL_ACCESSIBILITY_CONFIG));
      return INITIAL_ACCESSIBILITY_CONFIG;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_ACCESSIBILITY_CONFIG;
    }
  },

  saveAccessibilityConfig(config: AccessibilityConfig): void {
    localStorage.setItem(ACCESS_CONFIG_KEY, JSON.stringify(config));
  },

  getPairedDevices(): PairedDevice[] {
    const raw = localStorage.getItem(DEVICES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(INITIAL_PAIRED_DEVICES));
      return INITIAL_PAIRED_DEVICES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_PAIRED_DEVICES;
    }
  },

  savePairedDevices(devices: PairedDevice[]): void {
    localStorage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(devices));
  },

  getConnectedAccounts(): ConnectedAccount[] {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(INITIAL_CONNECTED_ACCOUNTS));
      return INITIAL_CONNECTED_ACCOUNTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_CONNECTED_ACCOUNTS;
    }
  },

  saveConnectedAccounts(accounts: ConnectedAccount[]): void {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  },

  connectAccount(account: ConnectedAccount): void {
    const accounts = this.getConnectedAccounts();
    const existingIndex = accounts.findIndex(a => a.platform === account.platform && a.userId === account.userId);
    if (existingIndex !== -1) {
      accounts[existingIndex] = account;
    } else {
      accounts.push(account);
    }
    this.saveConnectedAccounts(accounts);
  },

  disconnectAccount(accountId: string): void {
    const accounts = this.getConnectedAccounts();
    const filtered = accounts.filter(a => a.id !== accountId);
    this.saveConnectedAccounts(filtered);
  },

  clearAllData(): void {
    localStorage.removeItem(USERS_STORAGE_KEY);
    localStorage.removeItem(TASKS_STORAGE_KEY);
    localStorage.removeItem(LOGS_STORAGE_KEY);
    localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
    localStorage.removeItem(DEVICES_STORAGE_KEY);
  }
};
