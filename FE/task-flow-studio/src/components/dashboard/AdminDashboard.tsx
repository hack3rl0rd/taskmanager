import { useState } from 'react';
import { KanbanBoard } from '@/components/task/KanbanBoard';
import { TaskCard } from '@/components/task/TaskCard';
import { useTasks, useTakeTask, useUpdateTaskStatus, useClaimTask, usePublicTasks } from '@/hooks/useTasks';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { TaskStatus } from '@/types';
import { toast } from 'sonner';
import { Hand, CheckCircle, Clock, TrendingUp, BarChart3, Globe, Lock } from 'lucide-react';

export function AdminDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: tasks = [], isLoading } = useTasks();
  const { data: publicTasks = [] } = usePublicTasks();
  const takeTask = useTakeTask();
  const claimTask = useClaimTask();
  const updateStatus = useUpdateTaskStatus();

  const myTasks = tasks.filter((t) => typeof t.assignedAdmin === 'object' ? t.assignedAdmin?.id === user?.id : t.assignedAdmin === user?.email);
  const availableTasks = tasks.filter((t) => (t.status === 'AVAILABLE' || t.status === 'DEADLINE_APPROVED') && !t.assignedAdmin);
  const completedTasks = myTasks.filter((t) => t.status === 'COMPLETED');
  const pendingReview = tasks.filter((t) => t.status === 'PENDING_REVIEW');
  const publicAvailable = publicTasks.filter((t) => !t.assignedAdmin);

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateStatus.mutate({ id: taskId, status: newStatus });
  };

  const handleTakeTask = (taskId: string) => {
    takeTask.mutate(taskId, {
      onSuccess: () => toast.success('Task taken! Added to your tasks.'),
      onError: () => toast.error('Failed to take task'),
    });
  };

  const handleClaimTask = (taskId: string) => {
    claimTask.mutate(taskId, {
      onSuccess: () => toast.success('Task claimed!'),
      onError: () => toast.error('Failed to claim task'),
    });
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Your tasks and available work</p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'My Tasks', value: myTasks.length, icon: CheckCircle, color: 'text-foreground' },
          { label: 'Available', value: availableTasks.length, icon: Hand, color: 'text-info' },
          { label: 'Public Available', value: publicAvailable.length, icon: Globe, color: 'text-info' },
          { label: 'Pending Review', value: pendingReview.length, icon: Clock, color: 'text-warning' },
          { label: 'Completed', value: completedTasks.length, icon: TrendingUp, color: 'text-success' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <stat.icon className={cn('w-4 h-4', stat.color)} />
              <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
            </div>
            <p className={cn('text-2xl font-bold mt-1', stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Public Tasks Available to Claim */}
      {publicAvailable.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Globe className="w-5 h-5 text-info" /> Public Tasks — Claim Available
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {publicAvailable.map((task) => (
              <div key={task.id} className="relative">
                <TaskCard task={task} />
                <Button
                  size="sm"
                  className="absolute bottom-3 right-3"
                  onClick={(e) => { e.preventDefault(); handleClaimTask(task.id); }}
                  disabled={claimTask.isPending}
                >
                  Claim
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Tasks */}
      {availableTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Hand className="w-5 h-5 text-info" /> Available Tasks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableTasks.map((task) => (
              <div key={task.id} className="relative">
                <TaskCard task={task} />
                <Button
                  size="sm"
                  className="absolute bottom-3 right-3"
                  onClick={(e) => { e.preventDefault(); handleTakeTask(task.id); }}
                  disabled={takeTask.isPending}
                >
                  <Hand className="w-3.5 h-3.5 mr-1" /> Take Task
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kanban */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3">All Tasks</h2>
        <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} />
      </div>
    </div>
  );
}
