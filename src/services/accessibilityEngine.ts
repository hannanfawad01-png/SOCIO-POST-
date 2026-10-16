import { ScheduledTask, DispatchLogStep, PlatformType } from '../types';
import { PLATFORM_AUTOMATION_STEPS, SUPPORTED_PLATFORMS } from './platformData';
import { storageService } from './storageService';

export interface AndroidNodeInspection {
  nodeId: string;
  className: string;
  text: string;
  contentDescription: string;
  isClickable: boolean;
  isEditable: boolean;
  bounds: { x: number; y: number; width: number; height: number };
}

export const accessibilityEngine = {
  /**
   * Generates sample Android UI hierarchy nodes for inspecting platform layouts
   */
  getInspectedNodes(platform: PlatformType): AndroidNodeInspection[] {
    const pkg = SUPPORTED_PLATFORMS[platform]?.packageName || 'com.android.app';
    switch (platform) {
      case 'whatsapp':
      case 'whatsapp_business':
        return [
          { nodeId: `${pkg}:id/toolbar`, className: 'android.widget.Toolbar', text: 'WhatsApp', contentDescription: 'WhatsApp Home', isClickable: false, isEditable: false, bounds: { x: 0, y: 0, width: 1080, height: 160 } },
          { nodeId: `${pkg}:id/menuitem_search`, className: 'android.widget.TextView', text: 'Search...', contentDescription: 'Search contacts', isClickable: true, isEditable: true, bounds: { x: 820, y: 40, width: 120, height: 120 } },
          { nodeId: `${pkg}:id/conversation_contact_name`, className: 'android.widget.TextView', text: 'Target Recipient', contentDescription: 'Recipient Name', isClickable: true, isEditable: false, bounds: { x: 180, y: 220, width: 700, height: 90 } },
          { nodeId: `${pkg}:id/entry`, className: 'android.widget.EditText', text: 'Type a message', contentDescription: 'Message composer', isClickable: true, isEditable: true, bounds: { x: 30, y: 1980, width: 840, height: 140 } },
          { nodeId: `${pkg}:id/clip_attachment`, className: 'android.widget.ImageButton', text: '', contentDescription: 'Attach document or media', isClickable: true, isEditable: false, bounds: { x: 740, y: 1980, width: 100, height: 140 } },
          { nodeId: `${pkg}:id/send`, className: 'android.widget.ImageButton', text: '', contentDescription: 'Send', isClickable: true, isEditable: false, bounds: { x: 910, y: 1980, width: 140, height: 140 } },
        ];
      case 'telegram':
        return [
          { nodeId: `${pkg}:id/action_bar`, className: 'android.widget.FrameLayout', text: 'Telegram', contentDescription: '', isClickable: false, isEditable: false, bounds: { x: 0, y: 0, width: 1080, height: 160 } },
          { nodeId: `${pkg}:id/search_field`, className: 'android.widget.EditText', text: 'Search', contentDescription: 'Search chat', isClickable: true, isEditable: true, bounds: { x: 120, y: 40, width: 800, height: 100 } },
          { nodeId: `${pkg}:id/chat_text_edit`, className: 'org.telegram.ui.Components.EditTextCaption', text: 'Write a message...', contentDescription: 'Message input', isClickable: true, isEditable: true, bounds: { x: 40, y: 2000, width: 850, height: 130 } },
          { nodeId: `${pkg}:id/send_button`, className: 'android.widget.ImageView', text: '', contentDescription: 'Send Message', isClickable: true, isEditable: false, bounds: { x: 920, y: 2000, width: 130, height: 130 } },
        ];
      case 'sms':
        return [
          { nodeId: `${pkg}:id/recipient_text_view`, className: 'android.widget.MultiAutoCompleteTextView', text: 'To', contentDescription: 'Type names or phone numbers', isClickable: true, isEditable: true, bounds: { x: 40, y: 180, width: 1000, height: 110 } },
          { nodeId: `${pkg}:id/compose_message_text`, className: 'android.widget.EditText', text: 'Text (SMS)', contentDescription: 'Text message composer', isClickable: true, isEditable: true, bounds: { x: 40, y: 2010, width: 860, height: 130 } },
          { nodeId: `${pkg}:id/send_message_button`, className: 'android.widget.ImageButton', text: '', contentDescription: 'Send SMS', isClickable: true, isEditable: false, bounds: { x: 920, y: 2010, width: 130, height: 130 } },
        ];
      default:
        return [
          { nodeId: `${pkg}:id/main_content`, className: 'android.widget.FrameLayout', text: '', contentDescription: 'App Root View', isClickable: false, isEditable: false, bounds: { x: 0, y: 0, width: 1080, height: 2340 } },
          { nodeId: `${pkg}:id/composer_input`, className: 'android.widget.EditText', text: 'Share something...', contentDescription: 'Post composer', isClickable: true, isEditable: true, bounds: { x: 50, y: 300, width: 980, height: 350 } },
          { nodeId: `${pkg}:id/action_post`, className: 'android.widget.Button', text: 'Post', contentDescription: 'Publish update', isClickable: true, isEditable: false, bounds: { x: 820, y: 80, width: 210, height: 90 } },
        ];
    }
  },

  /**
   * Simulates full autonomous accessibility dispatch with step-by-step telemetry
   */
  async executeDispatch(
    task: ScheduledTask,
    onStep?: (step: DispatchLogStep, currentStepIdx: number, totalSteps: number) => void
  ): Promise<{ success: boolean; logs: DispatchLogStep[]; error?: string }> {
    const logs: DispatchLogStep[] = [...(task.logs || [])];
    const steps = PLATFORM_AUTOMATION_STEPS[task.platform] || [
      { stepIndex: 1, label: 'Initialize Dispatch Handshake', action: 'LAUNCH_APP', detail: 'Connecting to platform endpoint...' },
      { stepIndex: 2, label: 'Compose Message Payload', action: 'SET_TEXT', detail: 'Validating payload content...' },
      { stepIndex: 3, label: 'Execute Dispatch Request', action: 'CLICK_SEND', detail: 'Sending data over secure link...' },
      { stepIndex: 4, label: 'Confirm Delivery', action: 'VERIFY_SENT', detail: 'Awaiting acknowledgment...' },
    ];

    const isAccessibility = task.deliveryMethod === 'accessibility_service';
    const config = storageService.getAccessibilityConfig();

    // Check accessibility status if required
    if (isAccessibility && !config.serviceActive) {
      const errorStep: DispatchLogStep = {
        timestamp: new Date().toISOString(),
        stage: 'ERROR_SERVICE_OFFLINE',
        detail: 'Android Accessibility Service daemon is paused or inactive on host device.',
        status: 'error',
      };
      logs.push(errorStep);
      return { success: false, logs, error: 'Accessibility Service offline on paired Android device.' };
    }

    for (let i = 0; i < steps.length; i++) {
      const stepDef = steps[i];
      const startMs = Date.now();

      // Dynamic custom details
      let dynamicDetail = stepDef.detail;
      if (stepDef.action === 'CHECK_KEYGUARD') {
        dynamicDetail = 'Keyguard state verified: display active, companion foreground executor ready.';
      } else if (stepDef.action === 'LAUNCH_APP') {
        dynamicDetail = `Launching target package [${SUPPORTED_PLATFORMS[task.platform]?.packageName || 'native.app'}]`;
      } else if (stepDef.action === 'FIND_NODE') {
        dynamicDetail = `Traversed AccessibilityNodeInfo hierarchy -> matched target recipient "${task.recipient}"`;
      } else if (stepDef.action === 'SET_TEXT') {
        dynamicDetail = `Injected text (${task.content.length} characters) into editor node`;
      } else if (stepDef.action === 'ATTACH_MEDIA') {
        dynamicDetail = task.attachments?.length
          ? `Attached ${task.attachments.length} file(s): ${task.attachments.map(a => a.name).join(', ')}`
          : 'Skipped attachment node (no files attached)';
      }

      // Realistic timing interval for simulation
      const delay = Math.max(300, config.autoInputDelayMs + (Math.random() * 150 - 75));
      await new Promise(resolve => setTimeout(resolve, delay));

      const durationMs = Date.now() - startMs;
      const logStep: DispatchLogStep = {
        timestamp: new Date().toISOString(),
        stage: stepDef.action,
        detail: dynamicDetail,
        status: i === steps.length - 1 ? 'success' : 'info',
        durationMs,
      };

      logs.push(logStep);
      if (onStep) {
        onStep(logStep, i + 1, steps.length);
      }
    }

    // Success final log
    const completionStep: DispatchLogStep = {
      timestamp: new Date().toISOString(),
      stage: 'DISPATCH_COMPLETE',
      detail: `Message successfully posted to ${SUPPORTED_PLATFORMS[task.platform]?.displayName || task.platform} for recipient [${task.recipient}].`,
      status: 'success',
      durationMs: 120,
    };
    logs.push(completionStep);

    return { success: true, logs };
  }
};
