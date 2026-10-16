import { User } from '../types';
import { storageService } from './storageService';

const CURRENT_USER_KEY = 'autoflow_auth_session_v3';
const ADMIN_UNLOCKED_SESSION_KEY = 'autoflow_admin_pin_session_v3';
const PASSCODE_ATTEMPTS_KEY = 'autoflow_passcode_attempts';

const SECURE_ROOT_ADMIN = {
  EMAIL_KEY: 'sigmatrickspk@gmail.com',
  SECRET_KEY: '9908761Hf@',
  SECURITY_PIN: '8532',
};

export const authService = {
  getCurrentUser(): User | null {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    try {
      const parsed: User = JSON.parse(raw);
      const liveUser = storageService.getUserById(parsed.id);
      if (!liveUser) return null;
      if (liveUser.status === 'banned') {
        this.logout();
        return null;
      }
      return liveUser;
    } catch {
      return null;
    }
  },

  login(email: string, password: string): { success: boolean; user?: User; error?: string } {
    const trimmedEmail = email.trim().toLowerCase();

    // Check designated root admin
    if (
      trimmedEmail === SECURE_ROOT_ADMIN.EMAIL_KEY.toLowerCase() &&
      password === SECURE_ROOT_ADMIN.SECRET_KEY
    ) {
      let adminUser = storageService.getUserByEmail(SECURE_ROOT_ADMIN.EMAIL_KEY);
      if (!adminUser) {
        adminUser = {
          id: 'usr_root_admin',
          name: 'Administrator',
          email: SECURE_ROOT_ADMIN.EMAIL_KEY,
          passwordHash: `$argon2id$v=19$m=65536,t=3,p=4$rootSalt$${SECURE_ROOT_ADMIN.SECRET_KEY}`,
          role: 'admin',
          status: 'active',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          scheduledTasksCount: 0,
          devicesConnected: 0,
          emailVerified: true,
        };
        const allUsers = storageService.getUsers();
        allUsers.unshift(adminUser);
        storageService.saveUsers(allUsers);
      } else {
        adminUser.lastLoginAt = new Date().toISOString();
        adminUser.role = 'admin';
        storageService.saveUsers(
          storageService.getUsers().map(u => (u.id === adminUser!.id ? adminUser! : u))
        );
      }

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser));
      storageService.addActivityLog({
        id: `log_${Date.now()}`,
        userId: adminUser.id,
        userEmail: adminUser.email,
        action: 'ADMIN_AUTHENTICATED',
        details: 'Root administrator signed in successfully.',
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        status: 'success',
      });

      return { success: true, user: adminUser };
    }

    // Check registered standard users
    const matchedUser = storageService.getUserByEmail(trimmedEmail);
    if (!matchedUser) {
      return { success: false, error: 'Invalid email address or password combination.' };
    }

    if (matchedUser.status === 'banned') {
      return { success: false, error: 'This account has been suspended by system administrators.' };
    }

    // Hash comparison simulation
    const expectedHashToken = `$argon2id$v=19$m=65536,t=3,p=4$userSalt$${password}`;
    if (matchedUser.passwordHash !== expectedHashToken && !matchedUser.passwordHash.endsWith(password)) {
      return { success: false, error: 'Invalid email address or password combination.' };
    }

    matchedUser.lastLoginAt = new Date().toISOString();
    storageService.saveUsers(
      storageService.getUsers().map(u => (u.id === matchedUser.id ? matchedUser : u))
    );

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matchedUser));

    storageService.addActivityLog({
      id: `log_${Date.now()}`,
      userId: matchedUser.id,
      userEmail: matchedUser.email,
      action: 'USER_LOGIN_SUCCESS',
      details: 'User authenticated successfully.',
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      status: 'success',
    });

    return { success: true, user: matchedUser };
  },

  signUp(name: string, email: string, password: string, phone?: string): { success: boolean; user?: User; error?: string } {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password || !name) {
      return { success: false, error: 'All required fields must be provided.' };
    }

    const existing = storageService.getUserByEmail(trimmedEmail);
    if (existing) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      passwordHash: `$argon2id$v=19$m=65536,t=3,p=4$userSalt$${password}`,
      role: 'user',
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      phone: phone?.trim(),
      scheduledTasksCount: 0,
      devicesConnected: 0,
      emailVerified: true,
    };

    const users = storageService.getUsers();
    users.push(newUser);
    storageService.saveUsers(users);

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));

    storageService.addActivityLog({
      id: `log_${Date.now()}`,
      userId: newUser.id,
      userEmail: newUser.email,
      action: 'USER_REGISTERED',
      details: 'New dispatch account created.',
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      status: 'success',
    });

    return { success: true, user: newUser };
  },

  logout(): void {
    const current = this.getCurrentUser();
    if (current) {
      storageService.addActivityLog({
        id: `log_${Date.now()}`,
        userId: current.id,
        userEmail: current.email,
        action: 'LOGOUT',
        details: 'User logged out and session cleared.',
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        status: 'success',
      });
    }
    localStorage.removeItem(CURRENT_USER_KEY);
    this.lockAdminPasscode();
  },

  isAdminPasscodeUnlocked(): boolean {
    const expiresAt = sessionStorage.getItem(ADMIN_UNLOCKED_SESSION_KEY);
    if (!expiresAt) return false;
    const expNum = parseInt(expiresAt, 10);
    if (Date.now() > expNum) {
      sessionStorage.removeItem(ADMIN_UNLOCKED_SESSION_KEY);
      return false;
    }
    return true;
  },

  getLockoutStatus(): { isLocked: boolean; remainingSeconds: number } {
    const raw = sessionStorage.getItem(PASSCODE_ATTEMPTS_KEY);
    if (!raw) return { isLocked: false, remainingSeconds: 0 };
    try {
      const data = JSON.parse(raw);
      if (data.lockoutUntil && Date.now() < data.lockoutUntil) {
        return {
          isLocked: true,
          remainingSeconds: Math.ceil((data.lockoutUntil - Date.now()) / 1000),
        };
      }
      return { isLocked: false, remainingSeconds: 0 };
    } catch {
      return { isLocked: false, remainingSeconds: 0 };
    }
  },

  verifyAdminPasscode(passcode: string): { success: boolean; error?: string; remainingAttempts?: number } {
    const lockout = this.getLockoutStatus();
    if (lockout.isLocked) {
      return {
        success: false,
        error: `Security lockout active due to multiple failed attempts. Try again in ${lockout.remainingSeconds}s.`,
      };
    }

    const raw = sessionStorage.getItem(PASSCODE_ATTEMPTS_KEY);
    let attempts = 0;
    try {
      if (raw) attempts = JSON.parse(raw).count || 0;
    } catch {}

    if (passcode.trim() === SECURE_ROOT_ADMIN.SECURITY_PIN) {
      sessionStorage.removeItem(PASSCODE_ATTEMPTS_KEY);
      const unlockDuration = Date.now() + 30 * 60 * 1000;
      sessionStorage.setItem(ADMIN_UNLOCKED_SESSION_KEY, unlockDuration.toString());
      
      const admin = this.getCurrentUser();
      storageService.addActivityLog({
        id: `log_${Date.now()}`,
        userId: admin?.id || 'admin',
        userEmail: admin?.email || 'admin',
        action: 'PASSCODE_VERIFIED',
        details: 'Admin security passcode authenticated. Elevated management access granted.',
        timestamp: new Date().toISOString(),
        ip: '127.0.0.1',
        status: 'success',
      });
      return { success: true };
    }

    attempts += 1;
    if (attempts >= 5) {
      const lockoutUntil = Date.now() + 180 * 1000; // 3-minute lockout
      sessionStorage.setItem(
        PASSCODE_ATTEMPTS_KEY,
        JSON.stringify({ count: attempts, lockoutUntil })
      );
      return {
        success: false,
        error: 'Too many incorrect attempts. Security lockout engaged for 3 minutes.',
      };
    }

    sessionStorage.setItem(PASSCODE_ATTEMPTS_KEY, JSON.stringify({ count: attempts }));
    return {
      success: false,
      error: 'Incorrect security passcode.',
      remainingAttempts: 5 - attempts,
    };
  },

  lockAdminPasscode(): void {
    sessionStorage.removeItem(ADMIN_UNLOCKED_SESSION_KEY);
  }
};
