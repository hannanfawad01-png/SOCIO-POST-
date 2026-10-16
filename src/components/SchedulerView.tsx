import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Play, 
  Clock, 
  Repeat, 
  Trash2, 
  FileText, 
  Paperclip, 
  Smartphone, 
  Globe, 
  CheckCircle2, 
  AlertCircle, 
  Calendar,
  X,
  UploadCloud,
  Layers
} from 'lucide-react';
import { ScheduledTask, PlatformType, DeliveryMethod, RepeatInterval, User, DispatchAttachment } from '../types';
import { SUPPORTED_PLATFORMS } from '../services/platformData';
import { storageService } from '../services/storageService';
import { schedulerDaemon } from '../services/schedulerDaemon';

interface SchedulerViewProps {
  tasks: ScheduledTask[];
  onRefreshTasks: () => void;
  currentUser: User | null;
  onOpenTrace: (task: ScheduledTask) => void;
  onOpenAuth: () => void;
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  tasks,
  onRefreshTasks,
  currentUser,
  onOpenTrace,
  onOpenAuth,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'sent' | 'failed'>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [executingTaskId, setExecutingTaskId] = useState<string | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formPlatform, setFormPlatform] = useState<PlatformType>('whatsapp');
  const [formRecipient, setFormRecipient] = useState('');
  const [formRecipientName, setFormRecipientName] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formScheduledAt, setFormScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 15 * 60 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [formRepeat, setFormRepeat] = useState<RepeatInterval>('none');
  const [formDeliveryMethod, setFormDeliveryMethod] = useState<DeliveryMethod>('accessibility_service');
  const [formAttachments, setFormAttachments] = useState<DispatchAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Handle immediate task dispatch
  const handleRunNow = async (task: ScheduledTask) => {
    setExecutingTaskId(task.id);
    await schedulerDaemon.runTask(task);
    setExecutingTaskId(null);
    onRefreshTasks();
  };

  const handleDelete = (taskId: string) => {
    if (confirm('Are you sure you want to remove this scheduled dispatch?')) {
      storageService.deleteTask(taskId);
      onRefreshTasks();
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }

    if (!formTitle.trim() || !formRecipient.trim() || !formContent.trim()) {
      alert('Please fill in the title, recipient, and message content.');
      return;
    }

    const newTask: ScheduledTask = {
      id: `tsk_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      title: formTitle.trim(),
      platform: formPlatform,
      recipient: formRecipient.trim(),
      recipientName: formRecipientName.trim() || undefined,
      content: formContent.trim(),
      attachments: formAttachments.length > 0 ? formAttachments : undefined,
      scheduledAt: new Date(formScheduledAt).toISOString(),
      timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' : 'UTC',
      repeat: formRepeat,
      status: 'scheduled',
      deliveryMethod: formDeliveryMethod,
      attempts: 0,
      maxAttempts: 3,
      logs: [
        {
          timestamp: new Date().toISOString(),
          stage: 'SCHEDULED',
          detail: `Task registered in queue for ${new Date(formScheduledAt).toLocaleString()}`,
          status: 'info',
        },
      ],
      createdAt: new Date().toISOString(),
    };

    storageService.addTask(newTask);
    setIsCreateModalOpen(false);
    resetForm();
    onRefreshTasks();
  };

  const resetForm = () => {
    setFormTitle('');
    setFormPlatform('whatsapp');
    setFormRecipient('');
    setFormRecipientName('');
    setFormContent('');
    setFormAttachments([]);
    setFormRepeat('none');
    setFormDeliveryMethod('accessibility_service');
    const d = new Date(Date.now() + 15 * 60 * 1000);
    setFormScheduledAt(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  };

  const handleSimulatedFileUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      const sampleFiles: DispatchAttachment[] = [
        { id: `att_${Date.now()}_1`, name: 'Campaign_Graphic_HD.jpg', type: 'image/jpeg', size: '2.4 MB' },
        { id: `att_${Date.now()}_2`, name: 'Product_Catalog_2026.pdf', type: 'application/pdf', size: '3.1 MB' },
      ];
      setFormAttachments(prev => [...prev, sampleFiles[Math.floor(Math.random() * sampleFiles.length)]]);
      setIsUploading(false);
    }, 600);
  };

  const insertToken = (token: string) => {
    setFormContent(prev => prev + ` {${token}}`);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filterTab !== 'all' && task.status !== filterTab) return false;
    if (selectedPlatform !== 'all' && task.platform !== selectedPlatform) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchRecipient = task.recipient.toLowerCase().includes(q);
      const matchContent = task.content.toLowerCase().includes(q);
      return matchTitle || matchRecipient || matchContent;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Scheduled Dispatch Pipeline</h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated multi-platform messaging, media publishing, and native Android accessibility delivery.
          </p>
        </div>

        <button
          onClick={() => {
            if (!currentUser) {
              onOpenAuth();
            } else {
              setIsCreateModalOpen(true);
            }
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-sm shadow-indigo-600/30 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Schedule</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg shrink-0">
          {(['all', 'pending', 'sent', 'failed'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize whitespace-nowrap ${
                filterTab === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'all' ? 'All Dispatches' : tab === 'pending' ? 'Scheduled' : tab}
            </button>
          ))}
        </div>

        {/* Platform Selector & Search Input */}
        <div className="flex items-center gap-2 flex-1 max-w-lg">
          <select
            value={selectedPlatform}
            onChange={e => setSelectedPlatform(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Platforms</option>
            {Object.entries(SUPPORTED_PLATFORMS).map(([key, config]) => (
              <option key={key} value={key}>
                {config.displayName}
              </option>
            ))}
          </select>

          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search recipient, message, or title..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Task Queue Grid / List */}
      {filteredTasks.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">No scheduled dispatches found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery || filterTab !== 'all' || selectedPlatform !== 'all'
              ? 'Try modifying your filters or search terms.'
              : 'Create your first automated message or social post schedule to get started.'}
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-4 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg transition-colors"
          >
            Create New Schedule
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map(task => {
            const platformConfig = SUPPORTED_PLATFORMS[task.platform];
            const isPending = task.status === 'pending';
            const isSent = task.status === 'sent';
            const isFailed = task.status === 'failed';
            const isExecuting = task.status === 'executing' || executingTaskId === task.id;

            return (
              <div
                key={task.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors shadow-sm"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: platformConfig?.color || '#6366f1' }}
                      />
                      <span className="text-xs font-semibold text-white truncate max-w-[170px]">
                        {platformConfig?.displayName || task.platform}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {task.repeat !== 'none' && (
                        <span className="flex items-center gap-1 text-[11px] text-indigo-400 capitalize">
                          <Repeat className="w-3 h-3" />
                          <span>{task.repeat}</span>
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500">·</span>
                      <span
                        className={`text-[11px] font-medium capitalize ${
                          isSent ? 'text-emerald-400' : isFailed ? 'text-rose-400' : isExecuting ? 'text-indigo-400 animate-pulse' : 'text-amber-400'
                        }`}
                      >
                        {isExecuting ? 'Dispatching...' : task.status}
                      </span>
                    </div>
                  </div>

                  {/* Title & Target */}
                  <h3 className="text-sm font-semibold text-slate-200 mb-1 line-clamp-1">{task.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
                    <span className="font-mono text-slate-300">{task.recipient}</span>
                    {task.recipientName && (
                      <>
                        <span>·</span>
                        <span className="truncate">{task.recipientName}</span>
                      </>
                    )}
                  </div>

                  {/* Content Preview */}
                  <div className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-xs text-slate-300 font-sans line-clamp-3 mb-3">
                    {task.content}
                  </div>

                  {/* Attachments chip */}
                  {task.attachments && task.attachments.length > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-3">
                      <Paperclip className="w-3 h-3 text-indigo-400" />
                      <span>{task.attachments.length} attached file(s)</span>
                    </div>
                  )}
                </div>

                {/* Card Footer / Metadata & Actions */}
                <div className="pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span className="font-mono">
                        {new Date(task.scheduledAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {task.deliveryMethod === 'accessibility_service' ? (
                        <span className="flex items-center gap-1 text-emerald-400" title="Android Accessibility Service">
                          <Smartphone className="w-3 h-3" />
                          <span>Android Service</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-sky-400" title="Direct API Hook">
                          <Globe className="w-3 h-3" />
                          <span>Direct API</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => onOpenTrace(task)}
                      className="px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3 text-indigo-400" />
                      <span>Trace</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDelete(task.id)}
                        title="Delete Schedule"
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleRunNow(task)}
                        disabled={isExecuting}
                        title="Dispatch / Run Now"
                        className="px-2.5 py-1 text-[11px] font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-md transition-colors flex items-center gap-1 shadow-sm shadow-indigo-600/30"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isExecuting ? 'Running' : 'Run Now'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Schedule Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div 
            className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <h2 className="text-lg font-bold text-white tracking-tight">Create Automated Dispatch</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure your multi-platform schedule, native Android accessibility delivery, and payload.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="e.g. VIP Client Weekly Product Update"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Platform Selector Grid */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5">Select Channel</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {Object.entries(SUPPORTED_PLATFORMS).map(([key, config]) => {
                    const isSelected = formPlatform === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setFormPlatform(key as PlatformType);
                          setFormDeliveryMethod(config.requiresAccessibility ? 'accessibility_service' : 'api_hook');
                        }}
                        className={`p-2 rounded-lg border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-sm'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: config.color }}
                          />
                          <span className="text-[11px] font-semibold text-slate-200 truncate">
                            {config.displayName}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500 uppercase font-mono">
                          {config.requiresAccessibility ? 'Accessibility' : 'API Hook'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recipient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Target Recipient (Phone / Handle / ID)
                  </label>
                  <input
                    type="text"
                    required
                    value={formRecipient}
                    onChange={e => setFormRecipient(e.target.value)}
                    placeholder="e.g. +1 (555) 891-2300 or @channel"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Contact / Group Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={formRecipientName}
                    onChange={e => setFormRecipientName(e.target.value)}
                    placeholder="e.g. Horizon Ventures Advisory"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Message Composer & Tokens */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-medium text-slate-400">Message Content</label>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span>Insert variable:</span>
                    <button
                      type="button"
                      onClick={() => insertToken('name')}
                      className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded"
                    >
                      {'{name}'}
                    </button>
                    <button
                      type="button"
                      onClick={() => insertToken('date')}
                      className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded"
                    >
                      {'{date}'}
                    </button>
                    <button
                      type="button"
                      onClick={() => insertToken('time')}
                      className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded"
                    >
                      {'{time}'}
                    </button>
                  </div>
                </div>
                <textarea
                  required
                  rows={4}
                  value={formContent}
                  onChange={e => setFormContent(e.target.value)}
                  placeholder="Draft your message copy here..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                  <span>Standard tokens are automatically formatted upon delivery.</span>
                  <span>{formContent.length} characters</span>
                </div>
              </div>

              {/* Attachments Section */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-medium text-slate-400">Media & File Attachments</label>
                  <button
                    type="button"
                    onClick={handleSimulatedFileUpload}
                    disabled={isUploading}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Attach File'}</span>
                  </button>
                </div>

                {formAttachments.length === 0 ? (
                  <div
                    onClick={handleSimulatedFileUpload}
                    className="p-3 border border-dashed border-slate-800 hover:border-slate-700 rounded-lg text-center cursor-pointer transition-colors"
                  >
                    <span className="text-[11px] text-slate-500">
                      Click to attach images, documents, or catalogs for automated sending.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {formAttachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-slate-200 font-mono text-[11px]">{att.name}</span>
                          <span className="text-slate-500 text-[10px]">({att.size})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormAttachments(prev => prev.filter((_, i) => i !== idx))}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Schedule Timing & Recurrence */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Execution Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formScheduledAt}
                    onChange={e => setFormScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Recurrence Frequency</label>
                  <select
                    value={formRepeat}
                    onChange={e => setFormRepeat(e.target.value as RepeatInterval)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="none">One-Time Only</option>
                    <option value="daily">Daily Recurrence</option>
                    <option value="weekly">Weekly Recurrence</option>
                    <option value="monthly">Monthly Recurrence</option>
                  </select>
                </div>
              </div>

              {/* Delivery Protocol */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5">Delivery Pipeline</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormDeliveryMethod('accessibility_service')}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      formDeliveryMethod === 'accessibility_service'
                        ? 'bg-indigo-600/15 border-indigo-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-0.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Android Accessibility</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Controls device screen, launches app, injects text & sends.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormDeliveryMethod('api_hook')}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      formDeliveryMethod === 'api_hook'
                        ? 'bg-indigo-600/15 border-indigo-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-0.5">
                      <Globe className="w-3.5 h-3.5 text-sky-400" />
                      <span>Direct API Hook</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Dispatches via OAuth 2.0 or verified webhook relay.
                    </p>
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg transition-colors shadow-sm shadow-indigo-600/30"
                >
                  Schedule Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
