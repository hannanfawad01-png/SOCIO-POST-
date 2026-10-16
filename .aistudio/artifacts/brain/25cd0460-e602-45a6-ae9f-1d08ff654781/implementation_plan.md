# AutoFlow Dispatch: Autonomous Messaging, Android Accessibility Engine & Secure Admin Console

A comprehensive, production-grade scheduling and autonomous dispatch application inspired by SKEDit, supporting multi-platform message and media posting, a real-time Android Accessibility Service simulator, multi-channel API key/OAuth management, cross-account engagement analytics, and an admin-only protected console requiring security passcode 8532.

### User Review & Critical Decisions

> [!IMPORTANT]
> The following core security and architectural boundaries have been established:
> - **Dual-Gate Admin Privacy**: Admin account credentials (`sigmatrickspk@gmail.com` / `9908761Hf@`) and the security passcode (`8532`) are strictly protected with zero public UI exposure (no demo badges, quick-fill buttons, or visible hints).
> - **Account Credential Recovery in Admin Panel**: Protected behind the `8532` security passcode, administrators can inspect individual user data, view stored login credentials for account recovery, and manage account statuses (ban/unban).
> - **Autonomous Android Accessibility Execution**: Complete simulation and protocol specification for Android Accessibility Service daemon (`AutoFlowAccessibilityService`) covering screen wake, keyguard bypass, UI node inspection (`findAccessibilityNodeInfosByViewId`), text buffer injection (`ACTION_SET_TEXT`), attachment picker traversal, and delivery tick verification.

- **Confirmed Decision 1**: Android accessibility automation works alongside direct social media APIs (Twitter v2, Telegram Bot/MTProto, Slack webhooks, SMS/RCS, and Instagram Graph).
- **Confirmed Decision 2**: Admin console route is dual-factor protected: only authenticated root admin can navigate to the route, and viewing sensitive user credentials/passwords requires entering the `8532` passcode.
- **Recommended Default 3**: Background scheduler runs an autonomous polling daemon ticking every 2.5s with automated status transitions (`pending` -> `executing` -> `sent` / `failed`) and automatic recurrence rescheduling (daily, weekly, monthly).

---

### 1. Overview & Core Concept

- **What It Does**: AutoFlow Dispatch empowers users and organizations to schedule and automate messaging, notifications, and social media posts across WhatsApp, WhatsApp Business, Telegram, SMS/RCS, Instagram, Twitter/X, LinkedIn, Slack, and Email. It replicates native Android Accessibility Service device automation (like SKEDit) to unlock the screen, launch apps, inject text, attach media, and dispatch messages automatically at scheduled times.
- **Target Audience / Persona**: Social media managers, marketing automation engineers, executive assistants, growth leads, and enterprise operations managers needing reliable message delivery and unified audience engagement tracking.
- **Key Value**: Eliminates manual message sending chores, provides multi-platform synchronization in a single high-density dashboard, and offers enterprise administration with strict security protocols.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Scheduling Flow**: Users open the composer, choose a target platform (e.g. WhatsApp or Twitter), specify recipients, compose message text with dynamic variable tokens (`{name}`, `{date}`, `{time}`), attach media files with live previews, select execution time and recurrence (daily/weekly/monthly), and pick between Android Accessibility Service or Direct API Hook.
  2. **Android Accessibility Live Simulator Flow**: Users can view an interactive smartphone bezel running real-time accessibility automation. Clicking "Run Now" or "Execute Test" animates the device waking up, dismissing keyguard, launching the target app, traversing UI nodes, typing text, and tapping the send button.
  3. **Connected Platforms & API Key Management Flow**: Dedicated integration hub to connect accounts via OAuth 2.0 PKCE, direct API tokens, or Android accessibility pairing. Includes connection test diagnostics and scope management.
  4. **Analytics & Engagement Dashboard**: Real-time KPI metrics for dispatch delivery rates, channel volume distribution, delivery latency, and hourly engagement heatmaps.
  5. **Admin Console & 8532 Security Gate**: Root admin logs in securely. Accessing the Admin Console presents a hardened Security Passcode modal requiring the `8532` code. Once verified, the admin can view all users, manage account statuses (ban/unban), inspect user activity logs, and reveal login credentials for account recovery.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Dark slate utilitarian cockpit (`#020617` / `#0F172A`) engineered for high density, operational clarity, and zero visual clutter.
  - *Color Palette*:
    - Canvas Neutral: Deep Obsidian Slate (`#020617`, `#0F172A`)
    - Surface Containers: Tailored Dark Slate (`#1E293B`) with hairline borders (`#334155`)
    - High-Intent Accents: Electric Indigo (`#6366F1`) and Sky Cyan (`#0EA5E9`)
    - Operational States: Emerald Green (`#10B981`) for nominal/sent, Amber (`#F59E0B`) for pending, Crimson (`#EF4444`) for errors/banned
  - *Typography & Hierarchy*: Display brand font `Plus Jakarta Sans` for clean titles, paired with `JetBrains Mono` for tabular figures, view IDs, and timestamps (`font-mono tabular-nums`).
  - *Zero-Pill Discipline*: Clean unboxed metadata with typographic separators (`·`, `/`); interactive controls use segmented buttons rather than candy pills.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Android Accessibility Protocol Architecture**:
  - *Chosen Approach*: Dual-layer architecture consisting of a client-side execution simulator with realistic timing and UI node definitions, backed by native Android APK companion specifications (`AutoFlowAccessibilityService`, `accessibility_service_config.xml`, ADB pairing commands).
  - *Why*: Allows instantaneous browser-based interactive verification and demonstration, while providing real-world production configurations for physical Android deployment.
  - *Alternatives Considered*: Pure cloud-only Webhook dispatching (fails to support personal WhatsApp or native SMS without device accessibility).

- **Decision 2: Dual-Gate Security for Administration & Credentials**:
  - *Chosen Approach*: Two-tier verification. Tier 1 requires authentication with the root admin account. Tier 2 requires entering the `8532` security passcode to unlock sensitive user lists, password inspection, and account moderation.
  - *Why*: Satisfies strict user privacy requirements and prevents unauthorized personnel or shoulder-surfers from viewing sensitive user credentials.
  - *Alternatives Considered*: Single password login (lacks second-layer defense for elevated credential inspection).

- **Decision 3: Storage & Runtime Persistence Strategy**:
  - *Chosen Approach*: Persistent local storage abstraction with initial seed data, full CRUD task management, audit logging, and session encryption.
  - *Why*: Provides immediate, zero-latency state persistence across reloads without requiring external database provisioning in the browser environment.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AutoFlow Dispatch UI                            │
├───────────────┬────────────────────────┬───────────────┬───────────────┤
│ Scheduler View│ Accessibility Simulator│ Connected APIs│ Analytics Hub │
└───────┬───────┴───────────┬────────────┴───────┬───────┴───────┬───────┘
        │                   │                    │               │
        ▼                   ▼                    ▼               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Scheduler Background Daemon Engine                   │
│         (Autonomous 2.5s Polling Tick, Queue Sorter, Recurrence)       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│               Android Accessibility Service Dispatcher                 │
│  - PowerManager Wake Lock & Keyguard Dismiss                           │
│  - Package Intent Launch (WhatsApp, Telegram, Instagram, SMS, etc.)    │
│  - AccessibilityNodeInfo Traversal (ACTION_SET_TEXT, ACTION_CLICK)     │
│  - Real-time Trace & Delivery Status Verification                      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
        ┌───────────────────────────┴───────────────────────────┐
        ▼                                                       ▼
┌───────────────────────────────┐       ┌───────────────────────────────┐
│     Persistent Data Store     │       │     Admin Security Gateway    │
│  - Scheduled Tasks Queue      │       │  - Root Admin Auth (Session)  │
│  - Activity Logs & Telemetry  │       │  - 8532 Passcode Validator    │
│  - Connected Platform Accounts│       │  - User Management & Ban/Unban│
│  - Accessibility Config       │       │  - Credential Recovery Vault  │
└───────────────────────────────┘       └───────────────────────────────┘
```

- **Interactive State Transitions**:
  - Task Creation: Form submission -> input validation -> payload serialization -> `storageService.addTask` -> daemon queue registration -> audit log entry.
  - Immediate Dispatch ("Run Now"): User clicks play -> daemon acquires task lock -> status changes to `executing` -> accessibility stages stream to UI -> status updates to `sent` -> recurrence recalculation.
  - Admin Passcode Entry: Admin clicks Admin Console -> Passcode modal opens -> user inputs `8532` -> session key granted with 30-minute expiry -> user passwords and ban controls unlocked.
