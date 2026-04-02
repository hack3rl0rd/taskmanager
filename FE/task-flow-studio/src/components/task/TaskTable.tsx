import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Task } from '@/types';

const statusColors: Record<string, string> = {
  PENDING_REVIEW: 'bg-warning/10 text-warning',
  DEADLINE_REJECTED: 'bg-destructive/10 text-destructive',
  DEADLINE_APPROVED: 'bg-info/10 text-info',
  AVAILABLE: 'bg-muted text-muted-foreground',
  IN_PROGRESS: 'bg-info/10 text-info',
  WAITING_UPDATE: 'bg-warning/10 text-warning',
  SUBMITTED: 'bg-warning/10 text-warning',
  REVIEW: 'bg-primary/10 text-primary',
  COMPLETED: 'bg-success/10 text-success',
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
  WAITING_UPDATE: 'Waiting Update',
  SUBMITTED: 'Submitted',
  REVIEW: 'Review',
  COMPLETED: 'Completed',
};

interface TaskTableProps {
  tasks: Task[];
}

export function TaskTable({ tasks }: TaskTableProps) {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Title</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Priority</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Deadline</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Assigned To</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Created By</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
              <td className="py-3 px-4 text-muted-foreground font-mono text-xs">
                #{task.taskNumber}
              </td>
              <td className="py-3 px-4">
                <Link to={`/tasks/${task.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                  {task.title}
                </Link>
              </td>
              <td className="py-3 px-4">
                <Badge variant="secondary" className={cn('text-[10px]', statusColors[task.status])}>
                  {statusLabels[task.status] || task.status}
                </Badge>
              </td>
              <td className="py-3 px-4">
                <Badge variant="secondary" className={cn('text-[10px]', priorityColors[task.priority])}>
                  {task.priority}
                </Badge>
              </td>
              <td className="py-3 px-4 text-muted-foreground">
                {new Date(task.deadlineApproved || task.deadlineRequested).toLocaleDateString()}
              </td>
              <td className="py-3 px-4 text-muted-foreground">
                {typeof task.assignedAdmin === 'object'
                  ? task.assignedAdmin?.name
                  : task.assignedAdmin || <span className="text-muted-foreground/50">Unassigned</span>}
              </td>
              <td className="py-3 px-4 text-muted-foreground">
                {typeof task.createdBy === 'object' ? task.createdBy?.name : task.createdBy ?? '-'}
              </td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr>
              <td colSpan={7} className="py-12 text-center text-muted-foreground">
                No tasks found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
