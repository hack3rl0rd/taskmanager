import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileUpload } from '@/components/task/FileUpload';
import { useCreateTask } from '@/hooks/useTasks';
import { Loader2, Plus, Link as LinkIcon, FileText, XCircle, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { TaskPriority, TaskType, FileItem } from '@/types';

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const createTask = useCreateTask();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadlineRequested, setDeadlineRequested] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [type, setType] = useState<TaskType>('NORMAL');
  const [files, setFiles] = useState<File[]>([]);

  const [fileItems, setFileItems] = useState<FileItem[]>([]);

  const addFileItem = () => {
    setFileItems([...fileItems, { type: 'FILE', description: '' }]);
  };

  const addLinkItem = () => {
    setFileItems([...fileItems, { type: 'LINK', url: '', description: '' }]);
  };

  const removeFileItem = (index: number) => {
    setFileItems(fileItems.filter((_, i) => i !== index));
  };

  const updateFileItem = (index: number, field: keyof FileItem, value: any) => {
    const updated = [...fileItems];
    updated[index] = { ...updated[index], [field]: value };
    setFileItems(updated);
  };

  const handleFileChange = (index: number, file: File) => {
    const updated = [...fileItems];
    updated[index] = { ...updated[index], file, fileName: file.name, size: file.size };
    setFileItems(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deadlineRequested) {
      toast.error('Please select a deadline');
      return;
    }

    const deadlineISO = new Date(deadlineRequested).toISOString();

    const validFileItems = fileItems.filter(fl =>
      fl.type === 'LINK' ? fl.url?.trim() : fl.file
    );

    createTask.mutate(
      { title, description, deadlineRequested: deadlineISO, priority, type, fileItems: validFileItems },
      {
        onSuccess: () => {
          toast.success('Task created! Status: Pending Review — awaiting admin deadline approval.');
          navigate('/tasks');
        },
        onError: () => {
          toast.error('Failed to create task');
        },
      }
    );
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Create Task</h1>
        <p className="text-sm text-muted-foreground">Assign a new task — deadline must be approved by admin</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="desc">Description</Label>
          <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the task..." className="min-h-[120px]" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="deadline">Requested Deadline</Label>
            <Input id="deadline" type="date" value={deadlineRequested} onChange={(e) => setDeadlineRequested(e.target.value)} required />
            <p className="text-[10px] text-muted-foreground">Subject to admin approval</p>
          </div>
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="NORMAL">Normal Task</SelectItem>
                <SelectItem value="NAME_CARD">Name Card Request</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Dynamic File/Link Upload */}
        <div className="space-y-2">
          <Label>Files & Links</Label>
          <p className="text-[10px] text-muted-foreground -mt-1">
            Add multiple files or links, each with a description
          </p>

          <div className="space-y-3">
            {fileItems.map((item, idx) => (
              <div key={idx} className="rounded-lg border border-border p-3 space-y-2 bg-muted/20">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateFileItem(idx, 'type', 'FILE')}
                      className={cn(
                        'flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors',
                        item.type === 'FILE'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-muted-foreground'
                      )}
                    >
                      <FileText className="w-3 h-3" /> File
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFileItem(idx, 'type', 'LINK')}
                      className={cn(
                        'flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors',
                        item.type === 'LINK'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-muted-foreground'
                      )}
                    >
                      <LinkIcon className="w-3 h-3" /> Link
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFileItem(idx)}
                    className="ml-auto text-muted-foreground hover:text-destructive transition-colors p-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>

                {item.type === 'FILE' ? (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className={cn(
                      'flex-1 flex items-center gap-2 rounded-md border border-dashed px-3 py-2 text-xs transition-colors',
                      item.file ? 'border-primary/30 bg-primary/5' : 'border-border hover:border-muted-foreground'
                    )}>
                      <Upload className="w-3.5 h-3.5 text-muted-foreground" />
                      {item.file ? (
                        <span className="text-foreground truncate">{item.fileName}</span>
                      ) : (
                        <span className="text-muted-foreground">Click to choose file...</span>
                      )}
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleFileChange(idx, e.target.files[0])}
                    />
                  </label>
                ) : (
                  <Input
                    value={item.url || ''}
                    onChange={(e) => updateFileItem(idx, 'url', e.target.value)}
                    placeholder="https://..."
                    className="text-xs"
                  />
                )}

                <Input
                  value={item.description}
                  onChange={(e) => updateFileItem(idx, 'description', e.target.value)}
                  placeholder="Description (e.g., 'Design reference', 'Source URL')"
                  className="text-xs"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={addFileItem}>
              <FileText className="w-3.5 h-3.5 mr-1.5" /> Add File
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={addLinkItem}>
              <LinkIcon className="w-3.5 h-3.5 mr-1.5" /> Add Link
            </Button>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={createTask.isPending}>
            {createTask.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Create Task
          </Button>
        </div>
      </form>
    </div>
  );
}
