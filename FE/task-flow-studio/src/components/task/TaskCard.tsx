import { Link } from 'react-router-dom';
import { Clock, AlertTriangle, ArrowUpRight, CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Task } from '@/types';

const statusColors: Record<string, string> = {
  PENDING_REVIEW: 'bg-warning/10 text-warning',
  DEADLINE_REJECTED: 'bg-destructive/10 text-destructive',
  DEADLINE_APPROVED: 'bg-info/10 text-info',
  AVAILABLE: 'bg-muted text-muted-foreground',
  IN_PROGRESS: 'bg-info/10 text-info',
  SUBMITTED: 'bg-warning/10 text-warning',
  REVIEW: 'bg-primary/10 text-primary',
  DONE: 'bg-success/10 text-success',
};

const priorityColors: Record<string, string> = {
  HIGH: 'bg-destructive/10 text-destructive',
  MEDIUM: 'bg-warning/10 text-warning',
  LOW: 'bg-success/10 text-success',
};

const statusLabels: Record<string, string> = {
  PENDING_REVIEW: 'Pending Review',
  DEADLINE_REJECTED: 'Deadline Rejected',
  DEADLINE_APPROVED: 'Deadline Approved',
  AVAILABLE: 'Available',
  IN_PROGRESS: 'In Progress',
  SUBMITTED: 'Submitted',
  REVIEW: 'Review',
  DONE: 'Done',
};

interface TaskCardProps {
  task: Task;
  compact?: boolean;
}

export function TaskCard({ task, compact }: TaskCardProps) {
  const deadline = task.deadlineApproved || task.deadlineRequested;
  const isOverdue = new Date(deadline) < new Date() && task.status !== 'DONE';

  return (
    <Link
      to={`/tasks/${task.id}`}
      className={cn(
        'block rounded-lg border border-border bg-card p-4 hover:shadow-md transition-all hover:border-primary/30 group',
        compact && 'p-3'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          {task.type === 'NAME_CARD' && <CreditCard className="w-3.5 h-3.5 text-primary shrink-0" />}
          <span className="text-[10px] text-muted-foreground font-mono shrink-0">
            #{task.taskNumber}
          </span>
          <h3 className={cn('font-semibold text-card-foreground group-hover:text-primary transition-colors', 'text-sm')}>
            {task.title}
          </h3>
        </div>
        <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
      </div>

      {!compact && task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant="secondary" className={cn('text-[10px] font-medium', statusColors[task.status])}>
          {statusLabels[task.status] || task.status}
        </Badge>
        <Badge variant="secondary" className={cn('text-[10px] font-medium', priorityColors[task.priority])}>
          {task.priority}
        </Badge>
        {task.assignedAdmin && !compact && (
          <span className="text-[10px] text-muted-foreground">→ {typeof task.assignedAdmin === 'object' ? task.assignedAdmin?.name : task.assignedAdmin}</span>
        )}
      </div>

      <div className="flex items-center gap-1 mt-2.5 text-[11px] text-muted-foreground">
        {isOverdue ? (
          <AlertTriangle className="w-3 h-3 text-destructive" />
        ) : (
          <Clock className="w-3 h-3" />
        )}
        <span className={isOverdue ? 'text-destructive font-medium' : ''}>
          {new Date(deadline).toLocaleDateString()}
        </span>
      </div>
    </Link>
  );
}
