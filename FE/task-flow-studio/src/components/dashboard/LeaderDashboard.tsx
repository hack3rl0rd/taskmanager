import { useState } from 'react';
import { TaskCard } from '@/components/task/TaskCard';
import { TaskTable } from '@/components/task/TaskTable';
import { useTasks, useAssignTask, useSetVisibility } from '@/hooks/useTasks';
import { authApi } from '@/services/authApi';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import type { TaskStatus, User, TaskVisibility } from '@/types';
import { toast } from 'sonner';
import { Users, BarChart3, UserCheck, ArrowRight, TrendingUp, ListTodo, Globe, Lock, Eye } from 'lucide-react';

export function LeaderDashboard() {
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => authApi.getUsers(),
  });
  const assignTask = useAssignTask();
  const setVisibility = useSetVisibility();
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [selectedVisibility, setSelectedVisibility] = useState<TaskVisibility>('PRIVATE');

  const admins = users.filter((u: User) => u.role === 'ADMIN');
  const unassignedTasks = tasks.filter((t) => !t.assignedAdmin && t.status !== 'COMPLETED');
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;

  const adminWorkload = admins.map((admin: User) => {
    const adminTasks = tasks.filter((t) => typeof t.assignedAdmin === 'object' ? t.assignedAdmin?.id === admin.id : t.assignedAdmin === admin.email);
    return {
      admin,
      total: adminTasks.length,
      inProgress: adminTasks.filter((t) => t.status === 'IN_PROGRESS').length,
      completed: adminTasks.filter((t) => t.status === 'COMPLETED').length,
    };
  });

  const openAssignDialog = (task: any) => {
    setSelectedTask(task);
    setSelectedAdmin('');
    setSelectedVisibility(task.visibility || 'PRIVATE');
    setAssignDialogOpen(true);
  };

  const handleAssign = () => {
    if (!selectedTask || !selectedAdmin) return;
    assignTask.mutate(
      { id: selectedTask.id, adminId: selectedAdmin, visibility: selectedVisibility },
      {
        onSuccess: () => {
          toast.success(`Task assigned successfully`);
          setAssignDialogOpen(false);
        },
        onError: () => toast.error('Failed to assign task'),
      }
    );
  };

  const handleSetVisibility = (taskId: string, visibility: TaskVisibility) => {
    setVisibility.mutate(
      { id: taskId, visibility },
      {
        onSuccess: () => toast.success(`Task is now ${visibility === 'PUBLIC' ? 'public' : 'private'}`),
        onError: () => toast.error('Failed to update visibility'),
      }
    );
  };

  if (tasksLoading || usersLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Leader Dashboard</h1>
        <p className="text-sm text-muted-foreground">Manage admins, assign tasks, and set visibility</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: totalTasks, icon: ListTodo, color: 'text-foreground' },
          { label: 'Unassigned', value: unassignedTasks.length, icon: ArrowRight, color: 'text-warning' },
          { label: 'Completed', value: completedTasks, icon: TrendingUp, color: 'text-success' },
          { label: 'Active Admins', value: admins.length, icon: Users, color: 'text-info' },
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

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" /> Admin Performance
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {adminWorkload.map(({ admin, total, inProgress, completed }: any) => (
            <div key={admin.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{admin.name}</p>
                  <p className="text-[10px] text-muted-foreground">{admin.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold text-foreground">{total}</p>
                  <p className="text-[10px] text-muted-foreground">Total</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-info">{inProgress}</p>
                  <p className="text-[10px] text-muted-foreground">Active</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-success">{completed}</p>
                  <p className="text-[10px] text-muted-foreground">Done</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {unassignedTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-warning" /> Unassigned Tasks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unassignedTasks.map((task) => (
              <div key={task.id} className="relative">
                <TaskCard task={task} />
                <div className="absolute bottom-3 right-3 flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2"
                    onClick={(e) => {
                      e.preventDefault();
                      const newVis = task.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC';
                      handleSetVisibility(task.id, newVis);
                    }}
                    title={task.visibility === 'PUBLIC' ? 'Make Private' : 'Make Public'}
                  >
                    {task.visibility === 'PUBLIC' ? (
                      <Globe className="w-3 h-3 text-info" />
                    ) : (
                      <Lock className="w-3 h-3 text-muted-foreground" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    className="h-7"
                    onClick={(e) => { e.preventDefault(); openAssignDialog(task); }}
                  >
                    <UserCheck className="w-3.5 h-3.5 mr-1" /> Assign
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3">All Tasks</h2>
        <TaskTable tasks={tasks} />
      </div>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Assign <span className="font-medium text-foreground">{selectedTask?.title}</span> to an admin:
            </p>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Admin</label>
              <Select value={selectedAdmin} onValueChange={setSelectedAdmin}>
                <SelectTrigger><SelectValue placeholder="Select admin..." /></SelectTrigger>
                <SelectContent>
                  {admins.map((admin: User) => (
                    <SelectItem key={admin.id} value={admin.id}>{admin.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground flex items-center gap-1">
                <Eye className="w-3 h-3" /> Visibility
              </label>
              <Select value={selectedVisibility} onValueChange={(v) => setSelectedVisibility(v as TaskVisibility)}>
                <SelectTrigger>
                  <div className="flex items-center gap-2">
                    {selectedVisibility === 'PUBLIC' ? (
                      <><Globe className="w-3 h-3 text-info" /> Public — Any admin can claim</>
                    ) : (
                      <><Lock className="w-3 h-3 text-muted-foreground" /> Private — Only assigned admin</>
                    )}
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRIVATE">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3 h-3" /> Private
                    </div>
                  </SelectItem>
                  <SelectItem value="PUBLIC">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3 h-3 text-info" /> Public — Any admin can claim
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleAssign} disabled={!selectedAdmin || assignTask.isPending} className="w-full">
              {assignTask.isPending ? 'Assigning...' : 'Assign Task'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
