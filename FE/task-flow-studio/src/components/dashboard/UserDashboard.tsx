import { Link } from 'react-router-dom';
import { TaskCard } from '@/components/task/TaskCard';
import { useUserTasks } from '@/hooks/useTasks';
import { Button } from '@/components/ui/button';
import { CreditCard, PlusCircle } from 'lucide-react';

export function UserDashboard() {
  const { data: tasks = [], isLoading } = useUserTasks();

  const stats = [
    { label: 'My Tasks', value: tasks.length },
    { label: 'Pending Approval', value: tasks.filter((t) => t.status === 'PENDING_REVIEW' || t.status === 'DEADLINE_REJECTED').length },
    { label: 'In Progress', value: tasks.filter((t) => t.status === 'IN_PROGRESS').length },
    { label: 'Completed', value: tasks.filter((t) => t.status === 'COMPLETED').length },
  ];

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Tasks</h1>
          <p className="text-sm text-muted-foreground">Tasks you've created</p>
        </div>
        <div className="flex gap-2">
          <Link to="/name-card-request">
            <Button size="sm" variant="outline">
              <CreditCard className="w-4 h-4 mr-1.5" /> Request Name Card
            </Button>
          </Link>
          <Link to="/create-task">
            <Button size="sm">
              <PlusCircle className="w-4 h-4 mr-1.5" /> Create Task
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
            <p className="text-2xl font-bold mt-1 text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
}
