import { ScheduledTask, DispatchLogStep } from '../types';
import { storageService } from './storageService';
import { accessibilityEngine } from './accessibilityEngine';

type DaemonListener = (event: {
  type: 'TICK' | 'TASK_STARTED' | 'STEP' | 'TASK_COMPLETED' | 'TASK_FAILED';
  task?: ScheduledTask;
  step?: DispatchLogStep;
  currentStep?: number;
  totalSteps?: number;
}) => void;

class SchedulerDaemon {
  private timer: number | null = null;
  private isProcessing = false;
  private listeners: Set<DaemonListener> = new Set();
  private activeRunningTaskId: string | null = null;

  public start(): void {
    if (this.timer) return;
    this.timer = window.setInterval(() => {
      this.tick();
    }, 2500);
    // Initial immediate tick
    this.tick();
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public subscribe(listener: DaemonListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(event: Parameters<DaemonListener>[0]): void {
    this.listeners.forEach(fn => {
      try {
        fn(event);
      } catch (err) {
        console.error('Daemon listener error:', err);
      }
    });
  }

  public getActiveTaskId(): string | null {
    return this.activeRunningTaskId;
  }

  private async tick(): Promise<void> {
    if (this.isProcessing) return;

    this.notify({ type: 'TICK' });

    const tasks = storageService.getTasks();
    const now = new Date();

    // Find due pending or scheduled tasks
    const dueTask = tasks.find(t => {
      if (t.status !== 'pending' && t.status !== 'scheduled' && t.status !== 'queued') return false;
      const schedDate = new Date(t.scheduledAt);
      return schedDate <= now;
    });

    if (dueTask) {
      await this.runTask(dueTask);
    }
  }

  public async runTask(task: ScheduledTask): Promise<boolean> {
    if (this.isProcessing && this.activeRunningTaskId === task.id) return false;

    this.isProcessing = true;
    this.activeRunningTaskId = task.id;

    // Set task to executing
    const executingTask: ScheduledTask = {
      ...task,
      status: 'executing',
    };
    storageService.updateTask(executingTask);
    this.notify({ type: 'TASK_STARTED', task: executingTask });

    try {
      const result = await accessibilityEngine.executeDispatch(
        executingTask,
        (step, currentStep, totalSteps) => {
          this.notify({
            type: 'STEP',
            task: executingTask,
            step,
            currentStep,
            totalSteps,
          });
        }
      );

      if (result.success) {
        const completedTask: ScheduledTask = {
          ...executingTask,
          status: 'sent',
          lastExecutedAt: new Date().toISOString(),
          logs: result.logs,
        };
        storageService.updateTask(completedTask);

        // Handle recurrence
        if (task.repeat && task.repeat !== 'none') {
          this.scheduleNextRecurrence(task);
        }

        storageService.addActivityLog({
          id: `log_${Date.now()}`,
          userId: task.userId,
          userEmail: task.userName,
          action: 'DISPATCH_DELIVERED',
          details: `Successfully automated message delivery to ${task.platform.toUpperCase()} (${task.recipient})`,
          timestamp: new Date().toISOString(),
          ip: '192.168.1.104',
          status: 'success',
          platform: task.platform,
        });

        this.notify({ type: 'TASK_COMPLETED', task: completedTask });
        return true;
      } else {
        const failedTask: ScheduledTask = {
          ...executingTask,
          status: 'failed',
          failureReason: result.error || 'Execution encountered an unexpected node traversal failure',
          logs: result.logs,
        };
        storageService.updateTask(failedTask);

        storageService.addActivityLog({
          id: `log_${Date.now()}`,
          userId: task.userId,
          userEmail: task.userName,
          action: 'DISPATCH_FAILED',
          details: `Dispatch failed: ${result.error || 'Unknown error'}`,
          timestamp: new Date().toISOString(),
          ip: '192.168.1.104',
          status: 'error',
          platform: task.platform,
        });

        this.notify({ type: 'TASK_FAILED', task: failedTask });
        return false;
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Execution error';
      const failedTask: ScheduledTask = {
        ...executingTask,
        status: 'failed',
        failureReason: errMsg,
      };
      storageService.updateTask(failedTask);
      this.notify({ type: 'TASK_FAILED', task: failedTask });
      return false;
    } finally {
      this.isProcessing = false;
      this.activeRunningTaskId = null;
    }
  }

  private scheduleNextRecurrence(task: ScheduledTask): void {
    const current = new Date(task.scheduledAt);
    let nextDate = new Date(current);

    if (task.repeat === 'daily') {
      nextDate.setDate(nextDate.getDate() + 1);
    } else if (task.repeat === 'weekly') {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (task.repeat === 'monthly') {
      nextDate.setMonth(nextDate.getMonth() + 1);
    }

    const nextTask: ScheduledTask = {
      ...task,
      id: `tsk_${Date.now()}_recur`,
      scheduledAt: nextDate.toISOString(),
      timezone: task.timezone || 'UTC',
      status: 'scheduled',
      attempts: 0,
      maxAttempts: 3,
      logs: [
        {
          timestamp: new Date().toISOString(),
          stage: 'RECURRENCE_GENERATED',
          detail: `Automatically generated recurring dispatch for ${nextDate.toLocaleString()}`,
          status: 'info',
        },
      ],
      createdAt: new Date().toISOString(),
    };

    storageService.addTask(nextTask);
  }
}

export const schedulerDaemon = new SchedulerDaemon();
