import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { TaskCard } from './TaskCard';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@/types';

const columns: { id: TaskStatus; label: string; colorClass: string }[] = [
  { id: 'PENDING_REVIEW', label: 'Pending Review', colorClass: 'bg-kanban-created' },
  { id: 'AVAILABLE', label: 'Available', colorClass: 'bg-kanban-created' },
  { id: 'IN_PROGRESS', label: 'In Progress', colorClass: 'bg-kanban-progress' },
  { id: 'WAITING_UPDATE', label: 'Waiting Update', colorClass: 'bg-kanban-created' },
  { id: 'SUBMITTED', label: 'Submitted', colorClass: 'bg-kanban-submitted' },
  { id: 'COMPLETED', label: 'Completed', colorClass: 'bg-kanban-done' },
];

interface KanbanBoardProps {
  tasks: Task[];
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onStatusChange }: KanbanBoardProps) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !onStatusChange) return;
    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId as TaskStatus;
    onStatusChange(taskId, newStatus);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-6 gap-3 min-h-[500px]">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <Droppable key={col.id} droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={cn(
                    'rounded-xl p-3 transition-colors min-h-[200px]',
                    col.colorClass,
                    snapshot.isDraggingOver && 'ring-2 ring-primary/30'
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[10px] font-semibold text-foreground uppercase tracking-wider">
                      {col.label}
                    </h3>
                    <span className="text-[10px] font-bold text-muted-foreground bg-card rounded-full w-5 h-5 flex items-center justify-center">
                      {colTasks.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {colTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={cn(snapshot.isDragging && 'rotate-2 shadow-lg')}
                          >
                            <TaskCard task={task} compact />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}
