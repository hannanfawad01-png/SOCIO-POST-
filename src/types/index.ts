export type PlatformType = 
  | 'whatsapp'
  | 'whatsapp_business'
  | 'telegram'
  | 'sms'
  | 'instagram'
  | 'twitter'
  | 'linkedin'
  | 'email'
  | 'slack';

export type DeliveryMethod = 'accessibility_service' | 'api_hook' | 'cloud_bridge';

export type TaskStatus = 
  | 'scheduled' 
  | 'pending'
  | 'queued' 
  | 'dispatched' 
  | 'executing' 
  | 'sent' 
  | 'failed' 
  | 'needs_user_action' 
  | 'cancelled';

export type RepeatInterval = 'none' | 'daily' | 'weekly' | 'monthly';

export interface DispatchAttachment {
  id: string;
  name: string;
  type: string;
  size: string;
  previewUrl?: string;
}

export interface DispatchLogStep {
  timestamp: string;
  stage: string;
  detail: string;
  status: 'info' | 'success' | 'warning' | 'error';
  durationMs?: number;
}

export interface ScheduledTask {
  id: string;
  userId: string;
  userName: string;
  title: string;
  platform: PlatformType;
  recipient: string;
  recipientName?: string;
  content: string;
  attachments?: DispatchAttachment[];
  scheduledAt: string; // ISO string
  timezone: string; // IANA timezone e.g. "UTC", "America/New_York"
  repeat: RepeatInterval;
  status: TaskStatus;
  deliveryMethod: DeliveryMethod;
  attempts: number;
  maxAttempts: number;
  logs: DispatchLogStep[];
  createdAt: string;
  lastExecutedAt?: string;
  failureReason?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Secure Argon2id / bcrypt hash representation
  role: 'admin' | 'user';
  status: 'active' | 'banned';
  createdAt: string;
  lastLoginAt: string;
  phone?: string;
  scheduledTasksCount?: number;
  devicesConnected?: number;
  emailVerified?: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: string;
  ip: string;
  status: 'success' | 'warn' | 'error';
  platform?: PlatformType;
}

export interface DevicePermissions {
  accessibility: boolean;
  batteryOptExempt: boolean;
  exactAlarm: boolean;
  notifications: boolean;
}

export interface PairedDevice {
  id: string;
  userId: string;
  model: string;
  androidVersion: string;
  fcmToken: string;
  batteryLevel: number;
  lastSeenAt: string;
  status: 'online' | 'idle' | 'offline';
  permissions: DevicePermissions;
}

export interface AccessibilityConfig {
  serviceActive: boolean;
  batteryOptimizationWhitelisted: boolean;
  keyguardWakeEnabled: boolean;
  screenUnlockMethod: 'none' | 'prompt_unlock' | 'swipe';
  autoInputDelayMs: number;
  randomizeDelayJitter: boolean;
  hourlySafetyCap: number;
  daemonVersion: string;
  connectedDevice: {
    model: string;
    androidVersion: string;
    batteryLevel: number;
    lastPing: string;
  };
}

export interface PlatformConfig {
  platform: PlatformType;
  displayName: string;
  packageName: string;
  requiresAccessibility: boolean;
  apiConnected: boolean;
  description: string;
  color: string;
  iconName: string;
  supportsMedia: boolean;
  rateLimitNote?: string;
}
