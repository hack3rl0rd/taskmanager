import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CommentBox } from '@/components/task/CommentBox';
import { FileUpload } from '@/components/task/FileUpload';
import { taskApi } from '@/services/taskApi';
import { useTask, useComments, useApproveDeadline, useRejectDeadline, useSubmitResult, useCreateComment, useResolveComment, useTakeTask, useUserApproveTask, useUserRequestChanges, useRequestUpdate, useTaskMessages, useSendMessage, useTaskFiles, useAddTaskFile, useClaimTask, useApproveUpdate, useRejectUpdate } from '@/hooks/useTasks';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Clock,
  FileText,
  User,
  Send,
  CheckCircle,
  RotateCcw,
  Github,
  Paperclip,
  Loader2,
  Hand,
  XCircle,
  ThumbsUp,
  CreditCard,
  UserCheck,
  MessageSquare,
  Link as LinkIcon,
  Plus,
  Upload,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const statusColors: Record<string, string> = {
  PENDING_REVIEW: 'bg-warning/10 text-warning',
  DEADLINE_REJECTED: 'bg-destructive/10 text-destructive',
  DEADLINE_APPROVED: 'bg-info/10 text-info',
  AVAILABLE: 'bg-muted text-muted-foreground',
  IN_PROGRESS: 'bg-info/10 text-info',
  WAITING_UPDATE: 'bg-warning/10 text-warning',
  WAITING_ADMIN_REVIEW: 'bg-warning/10 text-warning',
  SUBMITTED: 'bg-warning/10 text-warning',
  REVIEW: 'bg-primary/10 text-primary',
  COMPLETED: 'bg-success/10 text-success',
};

const statusLabels: Record<string, string> = {
  PENDING_REVIEW: 'Pending Review',
  DEADLINE_REJECTED: 'Deadline Rejected',
  DEADLINE_APPROVED: 'Deadline Approved',
  AVAILABLE: 'Available',
  IN_PROGRESS: 'In Progress',
  WAITING_UPDATE: 'Waiting Update',
  WAITING_ADMIN_REVIEW: 'Waiting Admin Review',
  SUBMITTED: 'Submitted',
  REVIEW: 'Review',
  COMPLETED: 'Completed',
};

const priorityColors: Record<string, string> = {
  HIGH: 'bg-destructive/10 text-destructive',
  MEDIUM: 'bg-warning/10 text-warning',
  LOW: 'bg-success/10 text-success',
};

/** Client can add supplementary files/links whenever they still own the task workflow (backend allows any USER). */
const USER_CAN_ADD_TASK_FILE_STATUSES = new Set([
  'PENDING_REVIEW',
  'DEADLINE_REJECTED',
  'DEADLINE_APPROVED',
  'AVAILABLE',
  'IN_PROGRESS',
  'WAITING_UPDATE',
  'SUBMITTED',
  'REVIEW',
  'COMPLETED',
]);

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const qc = useQueryClient();

  const { data: task, isLoading: taskLoading } = useTask(id!);
  const { data: comments = [], isLoading: commentsLoading } = useComments(id!);
  const { data: messages = [] } = useTaskMessages(id!);
  const { data: taskFiles = [] } = useTaskFiles(id!);

  const approveDeadline = useApproveDeadline();
  const rejectDeadline = useRejectDeadline();
  const submitResult = useSubmitResult();
  const createComment = useCreateComment();
  const resolveComment = useResolveComment();
  const takeTask = useTakeTask();
  const claimTask = useClaimTask();
  const userApproveTask = useUserApproveTask();
  const userRequestChanges = useUserRequestChanges();
  const requestUpdate = useRequestUpdate();
  const sendMessage = useSendMessage();
  const addTaskFile = useAddTaskFile();
  const approveUpdate = useApproveUpdate();
  const rejectUpdate = useRejectUpdate();

  const [resultText, setResultText] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [resultFiles, setResultFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [chatMessage, setChatMessage] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [updateReason, setUpdateReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [showRejectUpdateDialog, setShowRejectUpdateDialog] = useState(false);
  const [rejectUpdateReason, setRejectUpdateReason] = useState('');

  const [newFileLinks, setNewFileLinks] = useState<Array<{ type: 'FILE' | 'LINK'; url: string; file?: File; description: string; fileName?: string; size?: number }>>([]);
  const [showFileUpdateDialog, setShowFileUpdateDialog] = useState(false);

  if (taskLoading || commentsLoading) {
    return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Loading...</p></div>;
  }

  if (!task) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Task not found.</p>
      </div>
    );
  }

  const isAdmin = role === 'ADMIN';
  const isLeader = role === 'ADMIN_LEADER';
  const isAdminOrLeader = isAdmin || isLeader;
  const isTaskUser = role === 'USER';
  const isOwner = typeof task.createdBy === 'object' ? (task.createdBy as any)?.id === user?.id : task.createdBy === user?.email;

  const canClientAddFiles =
    isTaskUser &&
    isOwner &&
    USER_CAN_ADD_TASK_FILE_STATUSES.has(task.status);

  const handleApproveDeadline = () => {
    if (!id) return;
    const dr = task.deadlineRequested;
    const deadlineApproved = dr ? (typeof dr === 'string' ? dr.slice(0, 10) : new Date(dr).toISOString().slice(0, 10)) : undefined;
    approveDeadline.mutate(
      { id, deadlineApproved },
      {
        onSuccess: () => toast.success('Deadline approved!'),
        onError: () => toast.error('Failed to approve deadline'),
      }
    );
  };

  const handleRejectDeadline = () => {
    if (!id) return;
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejecting the deadline');
      return;
    }
    rejectDeadline.mutate(
      { id, reason: rejectReason },
      {
        onSuccess: () => {
          toast.success('Deadline rejected!');
          setShowRejectDialog(false);
          setRejectReason('');
        },
        onError: () => toast.error('Failed to reject deadline'),
      }
    );
  };

  const handleTakeTask = () => {
    if (!id) return;
    takeTask.mutate(id, {
      onSuccess: () => toast.success('Task taken!'),
      onError: () => toast.error('Failed to take task'),
    });
  };

  const handleClaimTask = () => {
    if (!id) return;
    claimTask.mutate(id, {
      onSuccess: () => toast.success('Task claimed!'),
      onError: () => toast.error('Failed to claim task'),
    });
  };

  const handleRequestUpdate = () => {
    if (!id) return;
    if (!updateReason.trim()) {
      toast.error('Please provide a reason for requesting update');
      return;
    }
    requestUpdate.mutate(
      { id, reason: updateReason },
      {
        onSuccess: () => {
          toast.success('Update requested!');
          setShowUpdateDialog(false);
          setUpdateReason('');
        },
        onError: () => toast.error('Failed to request update'),
      }
    );
  };

  const handleSubmitResult = async () => {
    if (!id) return;
    setSubmitting(true);
    submitResult.mutate(
      { id, data: { resultText, githubLink, file: resultFiles[0] } },
      {
        onSuccess: () => {
          toast.success('Result submitted!');
          setSubmitting(false);
          setDialogOpen(false);
          setResultText('');
          setGithubLink('');
          setResultFiles([]);
        },
        onError: () => {
          toast.error('Failed to submit result');
          setSubmitting(false);
        },
      }
    );
  };

  const handleComment = (content: string, parentId?: string) => {
    if (!id) return;
    createComment.mutate(
      { taskId: id, content, parentId },
      {
        onSuccess: () => toast.success('Comment added!'),
        onError: () => toast.error('Failed to add comment'),
      }
    );
  };

  const handleResolve = (commentId: string) => {
    resolveComment.mutate(commentId, {
      onSuccess: () => toast.success('Comment resolved!'),
      onError: () => toast.error('Failed to resolve comment'),
    });
  };

  const handleSendMessage = () => {
    if (!id || !chatMessage.trim()) return;
    sendMessage.mutate(
      { taskId: id, content: chatMessage, type: 'TEXT' },
      {
        onSuccess: () => {
          toast.success('Message sent!');
          setChatMessage('');
        },
        onError: () => toast.error('Failed to send message'),
      }
    );
  };

  const handleUserApprove = () => {
    if (!id) return;
    userApproveTask.mutate(id, {
      onSuccess: () => toast.success('Task approved!'),
      onError: () => toast.error('Failed to approve task'),
    });
  };

  const handleUserRequestChanges = () => {
    if (!id) return;
    userRequestChanges.mutate(
      { id, feedback: 'Please review and make changes' },
      {
        onSuccess: () => toast.success('Changes requested!'),
        onError: () => toast.error('Failed to request changes'),
      }
    );
  };

  const handleApproveUpdate = () => {
    if (!id) return;
    approveUpdate.mutate(id, {
      onSuccess: () => toast.success('Files approved! Task back to In Progress.'),
      onError: () => toast.error('Failed to approve files'),
    });
  };

  const handleRejectUpdate = () => {
    if (!id) return;
    rejectUpdate.mutate(
      { taskId: id, reason: rejectUpdateReason },
      {
        onSuccess: () => {
          toast.success('Files rejected. Task back to In Progress.');
          setShowRejectUpdateDialog(false);
          setRejectUpdateReason('');
        },
        onError: () => toast.error('Failed to reject files'),
      }
    );
  };

  const addFileLinkRow = () => {
    setNewFileLinks([...newFileLinks, { type: 'FILE', url: '', description: '' }]);
  };

  const removeFileLinkRow = (index: number) => {
    setNewFileLinks(newFileLinks.filter((_, i) => i !== index));
  };

  const updateFileLinkRow = (index: number, field: string, value: string) => {
    const updated = [...newFileLinks];
    if (field === 'type') {
      updated[index] = { ...updated[index], type: value as 'FILE' | 'LINK' };
    } else if (field === 'url') {
      updated[index] = { ...updated[index], url: value };
    } else if (field === 'description') {
      updated[index] = { ...updated[index], description: value };
    }
    setNewFileLinks(updated);
  };

  const handleFileUploadChange = (index: number, file: File) => {
    const updated = [...newFileLinks];
    updated[index] = { ...updated[index], file, fileName: file.name, size: file.size, url: URL.createObjectURL(file) };
    setNewFileLinks(updated);
  };

  const handleSubmitNewFiles = () => {
    if (!id) return;
    const toSubmit = newFileLinks.filter((fl) => fl.url.trim());
    if (toSubmit.length === 0) {
      toast.error('Add at least one file or link');
      return;
    }
    const isInProgress = task.status === 'IN_PROGRESS';
    const wasWaitingUpdate = task.status === 'WAITING_UPDATE';

    if (isInProgress) {
      // NEW FLOW: files go through admin review — use add-files endpoint
      const promises = toSubmit.map((fl) =>
        taskApi.addFilesWithReview(id, {
          taskId: id,
          type: fl.type,
          url: fl.url,
          fileName: fl.fileName,
          description: fl.description,
          size: fl.size || 0,
        })
      );
      Promise.all(promises)
        .then(async () => {
          toast.success('Files submitted for admin review!');
          qc.invalidateQueries({ queryKey: ['tasks', id] });
          qc.invalidateQueries({ queryKey: ['task-files', id] });
          setShowFileUpdateDialog(false);
          setNewFileLinks([]);
        })
        .catch(() => toast.error('Failed to submit files'));
      return;
    }

    // EXISTING FLOW: WAITING_UPDATE or other statuses — use legacy flow
    const promises = toSubmit.map((fl) =>
      addTaskFile.mutateAsync({
        taskId: id,
        data: {
          taskId: id,
          type: fl.type,
          url: fl.url,
          fileName: fl.fileName,
          description: fl.description,
          size: fl.size || 0,
        },
      })
    );
    Promise.all(promises)
      .then(async () => {
        if (wasWaitingUpdate) {
          try {
            await taskApi.userFinishTaskFileUpdate(id);
          } catch {
            toast.error('Files saved but failed to notify admin — try again or contact support');
            return;
          }
        }
        toast.success(
          wasWaitingUpdate ? 'Files updated! Admin has been notified.' : 'Files and links added.'
        );
        qc.invalidateQueries({ queryKey: ['tasks', id] });
        setShowFileUpdateDialog(false);
        setNewFileLinks([]);
      })
      .catch(() => toast.error('Failed to update files'));
  };

  const deadline = task.deadlineApproved || task.deadlineRequested;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            {task.type === 'NAME_CARD' && <CreditCard className="w-5 h-5 text-primary" />}
            <h1 className="text-2xl font-bold text-foreground">{task.title}</h1>
          </div>
          {task.taskNumber && (
            <p className="text-xs text-muted-foreground mt-1">Task #{task.taskNumber}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="secondary" className={cn('text-xs', statusColors[task.status])}>
              {statusLabels[task.status] || task.status}
            </Badge>
            <Badge variant="secondary" className={cn('text-xs', priorityColors[task.priority])}>
              {task.priority}
            </Badge>
            {task.visibility === 'PUBLIC' && (
              <Badge variant="secondary" className="text-xs bg-info/10 text-info">
                Public
              </Badge>
            )}
            {task.type === 'NAME_CARD' && (
              <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                Name Card
              </Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Admin/Leader: Approve/Reject deadline */}
          {isAdminOrLeader && task.status === 'PENDING_REVIEW' && (
            <>
              <Button size="sm" onClick={handleApproveDeadline} disabled={approveDeadline.isPending}>
                {approveDeadline.isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                <ThumbsUp className="w-3.5 h-3.5 mr-1.5" /> Approve
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setShowRejectDialog(true)}>
                <XCircle className="w-3.5 h-3.5 mr-1.5" /> Reject
              </Button>
            </>
          )}

          {/* Admin: Request Update (when IN_PROGRESS) */}
          {isAdminOrLeader && task.status === 'IN_PROGRESS' && (
            <Button size="sm" variant="outline" onClick={() => setShowUpdateDialog(true)}>
              <Upload className="w-3.5 h-3.5 mr-1.5" /> Request Update
            </Button>
          )}

          {/* Admin: Review files added to an IN_PROGRESS task */}
          {isAdminOrLeader && task.status === 'WAITING_ADMIN_REVIEW' && (
            <>
              <Button size="sm" onClick={handleApproveUpdate} disabled={approveUpdate.isPending}>
                {approveUpdate.isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                <ThumbsUp className="w-3.5 h-3.5 mr-1.5" /> Accept Update
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setShowRejectUpdateDialog(true)}>
                <XCircle className="w-3.5 h-3.5 mr-1.5" /> Reject Update
              </Button>
            </>
          )}

          {/* Admin: Take/Claim unassigned task */}
          {isAdmin && (task.status === 'AVAILABLE' || task.status === 'DEADLINE_APPROVED') && !task.assignedAdmin && (
            <>
              <Button size="sm" onClick={handleTakeTask} disabled={takeTask.isPending}>
                {takeTask.isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                <Hand className="w-3.5 h-3.5 mr-1.5" /> Take Task
              </Button>
            </>
          )}

          {/* Admin: Claim public task */}
          {isAdminOrLeader && task.status === 'AVAILABLE' && task.visibility === 'PUBLIC' && !task.assignedAdmin && (
            <Button size="sm" variant="outline" onClick={handleClaimTask} disabled={claimTask.isPending}>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Claim Task
            </Button>
          )}

          {/* Admin: Submit result */}
          {isAdminOrLeader && (task.status === 'IN_PROGRESS' || task.status === 'REVIEW') && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Send className="w-3.5 h-3.5 mr-1.5" /> Submit Result
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Submit Result</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>Result Description</Label>
                    <Textarea
                      value={resultText}
                      onChange={(e) => setResultText(e.target.value)}
                      placeholder="Describe the completed work..."
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>GitHub Link (optional)</Label>
                    <Input
                      value={githubLink}
                      onChange={(e) => setGithubLink(e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Upload File (optional)</Label>
                    <FileUpload files={resultFiles} onChange={setResultFiles} multiple={false} />
                  </div>
                  <Button onClick={handleSubmitResult} disabled={submitting || !resultText.trim()} className="w-full">
                    {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    Submit
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* User: Approve/Request Changes */}
          {isTaskUser && task.status === 'SUBMITTED' && (
            <>
              <Button size="sm" variant="outline" onClick={handleUserRequestChanges}>
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Request Changes
              </Button>
              <Button size="sm" onClick={handleUserApprove}>
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Approve
              </Button>
            </>
          )}

          {/* Client: add files/links (any time task is still active; WAITING_UPDATE = admin asked for materials) */}
          {canClientAddFiles && (
            <Button size="sm" variant={task.status === 'WAITING_UPDATE' ? 'default' : 'outline'} onClick={() => setShowFileUpdateDialog(true)}>
              <Paperclip className="w-3.5 h-3.5 mr-1.5" />
              {task.status === 'WAITING_UPDATE' ? 'Update Files' : 'Add files / links'}
            </Button>
          )}
        </div>
      </div>

      {/* Deadline negotiation banner */}
      {task.status === 'DEADLINE_REJECTED' && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 mb-6">
          <p className="text-sm font-medium text-destructive">Deadline Rejected</p>
          <p className="text-xs text-muted-foreground mt-1">
            Reason: {task.visibilityReason || 'No reason provided'}. Please discuss in the chat and agree on a new deadline.
          </p>
        </div>
      )}

      {task.status === 'WAITING_UPDATE' && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 mb-6">
          <p className="text-sm font-medium text-warning">Update Requested</p>
          <p className="text-xs text-muted-foreground mt-1">
            {task.visibilityReason || 'Admin has requested you to update the task files.'}
          </p>
        </div>
      )}

      {task.status === 'PENDING_REVIEW' && isTaskUser && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 mb-6">
          <p className="text-sm font-medium text-warning">Waiting for Admin Approval</p>
          <p className="text-xs text-muted-foreground mt-1">
            Your task and requested deadline are being reviewed by an admin.
          </p>
        </div>
      )}

      {task.status === 'WAITING_ADMIN_REVIEW' && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 mb-6">
          <p className="text-sm font-medium text-warning">New Files Pending Review</p>
          <p className="text-xs text-muted-foreground mt-1">
            The user added new files/links. Please review and approve or reject them.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" /> Description
            </h2>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{task.description}</p>
          </div>

          {/* Task Files (from TaskFile entity) */}
          {taskFiles.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-muted-foreground" /> Files & Links
              </h2>
              <div className="space-y-2">
                {taskFiles.map((file) => (
                  <div
                    key={file.id}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border p-2.5 transition-all',
                      file.isPending
                        ? 'border-warning/40 bg-warning/5 ring-1 ring-warning/20'
                        : file.isNew
                        ? 'border-primary/30 bg-primary/5 ring-1 ring-primary/20'
                        : 'border-border bg-muted/30'
                    )}
                  >
                    {file.type === 'LINK' ? (
                      <LinkIcon className={cn('w-4 h-4 shrink-0', file.isPending ? 'text-warning' : file.isNew ? 'text-primary' : 'text-muted-foreground')} />
                    ) : (
                      <FileText className={cn('w-4 h-4 shrink-0', file.isPending ? 'text-warning' : file.isNew ? 'text-primary' : 'text-muted-foreground')} />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        'text-sm font-medium text-foreground truncate',
                        file.isPending && 'text-warning'
                      )}>
                        {file.fileName || file.url}
                        {file.isPending ? (
                          <Badge variant="secondary" className="ml-2 text-[8px] px-1 py-0 bg-warning/10 text-warning">
                            PENDING
                          </Badge>
                        ) : file.isNew ? (
                          <Badge variant="secondary" className="ml-2 text-[8px] px-1 py-0 bg-primary/10 text-primary">
                            NEW
                          </Badge>
                        ) : null}
                      </p>
                      {file.description && (
                        <p className="text-[10px] text-muted-foreground mt-0.5">{file.description}</p>
                      )}
                    </div>
                    {file.size && file.size > 0 && (
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {(file.size / 1024).toFixed(0)} KB
                      </span>
                    )}
                    {file.url && (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline shrink-0"
                      >
                        Open
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legacy Attachments */}
          {(task.attachments?.length ?? 0) > 0 && taskFiles.length === 0 && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-muted-foreground" /> Attachments
              </h2>
              <div className="space-y-2">
                {task.attachments.map((att) => (
                  <div key={att.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5 bg-muted/30">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{att.name}</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {(att.size / 1024).toFixed(0)} KB
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {task.result && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" /> Result
              </h2>
              <p className="text-sm text-foreground leading-relaxed">{task.result.resultText}</p>
              {task.result.githubLink && (
                <a
                  href={task.result.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-primary hover:underline mt-3"
                >
                  <Github className="w-4 h-4" /> {task.result.githubLink}
                </a>
              )}
              <p className="text-[10px] text-muted-foreground mt-2">
                Submitted {new Date(task.result.submittedAt).toLocaleDateString()}
              </p>
            </div>
          )}

          {/* Task Conversation (Chat) */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" /> Task Conversation
            </h2>

            {/* Message Thread */}
            <div className="space-y-3 max-h-80 overflow-y-auto mb-4">
              {messages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No messages yet. Use this chat for deadline negotiation and file clarification.
                </p>
              )}
              {messages.map((msg) => {
                const isMe = typeof msg.senderId === 'string'
                  ? msg.senderId === user?.id
                  : (msg as any)?.senderId === user?.id || msg.senderName === user?.name;
                return (
                  <div key={msg.id} className={cn('flex gap-2', isMe ? 'flex-row-reverse' : '')}>
                    <div className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold',
                      isMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}>
                      {msg.senderName?.charAt(0).toUpperCase()}
                    </div>
                    <div className={cn('max-w-[80%] rounded-lg px-3 py-2 text-xs', isMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground')}>
                      <p className="font-medium text-[10px] opacity-70 mb-1">{msg.senderName} · {msg.senderRole}</p>
                      <p className="break-words">{msg.content}</p>
                      {msg.type !== 'TEXT' && (
                        <Badge variant="secondary" className="mt-1 text-[8px]">{msg.type.replace('_', ' ')}</Badge>
                      )}
                      <p className="text-[9px] opacity-50 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <div className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type a message..."
                className="text-xs"
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
              />
              <Button size="sm" onClick={handleSendMessage} disabled={!chatMessage.trim()}>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Comments (legacy) */}
          <div className="rounded-xl border border-border bg-card p-5">
            <CommentBox comments={comments} onSubmit={handleComment} onResolve={handleResolve} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Created by</span>
              <span className="font-medium text-foreground ml-auto">
                {typeof task.createdBy === 'object' ? (task.createdBy as any)?.name : task.createdBy}
              </span>
            </div>
            {task.assignedAdmin && (
              <div className="flex items-center gap-2 text-sm">
                <UserCheck className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Assigned to</span>
                <span className="font-medium text-foreground ml-auto">
                  {typeof task.assignedAdmin === 'object' ? (task.assignedAdmin as any)?.name : task.assignedAdmin}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Requested</span>
              <span className="font-medium text-foreground ml-auto">
                {new Date(task.deadlineRequested).toLocaleDateString()}
              </span>
            </div>
            {task.deadlineApproved && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-success" />
                <span className="text-muted-foreground">Approved</span>
                <span className="font-medium text-success ml-auto">
                  {new Date(task.deadlineApproved).toLocaleDateString()}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Created</span>
              <span className="font-medium text-foreground ml-auto">
                {new Date(task.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reject Deadline Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Deadline</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Please provide a reason for rejecting the deadline. The user will be notified via chat.
            </p>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="min-h-[80px]"
            />
            <Button
              onClick={handleRejectDeadline}
              disabled={!rejectReason.trim() || rejectDeadline.isPending}
              className="w-full"
              variant="destructive"
            >
              {rejectDeadline.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Reject Deadline
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Update Dialog */}
      <Dialog open={showRejectUpdateDialog} onOpenChange={setShowRejectUpdateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject New Files</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              The pending files will be removed and the task will return to <strong>In Progress</strong>.
              Provide a reason if you'd like the user to know why.
            </p>
            <Textarea
              value={rejectUpdateReason}
              onChange={(e) => setRejectUpdateReason(e.target.value)}
              placeholder="Reason (optional)..."
              className="min-h-[80px]"
            />
            <Button
              onClick={handleRejectUpdate}
              disabled={rejectUpdate.isPending}
              className="w-full"
              variant="destructive"
            >
              {rejectUpdate.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Reject Files
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Request Update Dialog */}
      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Task Update</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Request the user to update their task with additional files or information.
            </p>
            <Textarea
              value={updateReason}
              onChange={(e) => setUpdateReason(e.target.value)}
              placeholder="What needs to be updated?"
              className="min-h-[80px]"
            />
            <Button
              onClick={handleRequestUpdate}
              disabled={!updateReason.trim() || requestUpdate.isPending}
              className="w-full"
            >
              {requestUpdate.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Request Update
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Update Files Dialog (User) */}
      <Dialog open={showFileUpdateDialog} onOpenChange={setShowFileUpdateDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{task.status === 'WAITING_UPDATE' ? 'Update Task Files' : 'Add files or links'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              {task.status === 'WAITING_UPDATE'
                ? 'Add new files or links. These will be marked as NEW for the admin to review.'
                : 'Add supplementary documents or URLs (e.g. Drive, Figma). New items are highlighted for your admin. Prefer type Link for cloud files; local file rows store a preview URL only unless you host the file elsewhere.'}
            </p>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {newFileLinks.map((fl, idx) => (
                <div key={idx} className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={fl.type}
                      onChange={(e) => updateFileLinkRow(idx, 'type', e.target.value)}
                      className="text-xs border rounded px-2 py-1"
                    >
                      <option value="FILE">File</option>
                      <option value="LINK">Link</option>
                    </select>
                    {fl.type === 'FILE' ? (
                      <label className="flex items-center gap-2 text-xs text-primary cursor-pointer">
                        <Upload className="w-3 h-3" />
                        {fl.fileName || 'Choose file'}
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleFileUploadChange(idx, e.target.files[0])}
                        />
                      </label>
                    ) : (
                      <Input
                        value={fl.url}
                        onChange={(e) => updateFileLinkRow(idx, 'url', e.target.value)}
                        placeholder="https://..."
                        className="text-xs flex-1"
                      />
                    )}
                    <button
                      onClick={() => removeFileLinkRow(idx)}
                      className="text-destructive hover:text-destructive/80 p-1"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                  <Input
                    value={fl.description}
                    onChange={(e) => updateFileLinkRow(idx, 'description', e.target.value)}
                    placeholder="Description (e.g., 'Final design mockup')"
                    className="text-xs"
                  />
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={addFileLinkRow} className="w-full">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Add File or Link
            </Button>

            <Button
              onClick={handleSubmitNewFiles}
              disabled={newFileLinks.length === 0 || newFileLinks.every(fl => !fl.url.trim())}
              className="w-full"
            >
              <Upload className="w-4 h-4 mr-2" />
              Submit Updated Files
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
