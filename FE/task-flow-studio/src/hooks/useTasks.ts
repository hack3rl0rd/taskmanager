import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '@/services/taskApi';
import { commentApi } from '@/services/commentApi';
import { messageApi } from '@/services/messageApi';
import { notificationApi } from '@/services/notificationApi';
import type {
  CreateTaskRequest,
  SubmitResultRequest,
  CreateCommentRequest,
  NameCardRequest,
  SendMessageRequest,
  AddFileRequest,
  TaskVisibility,
  Notification,
  Message,
  TaskFile,
} from '@/types';

export function useTasks(params?: { status?: string; priority?: string; search?: string }) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => taskApi.getAll(params),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['tasks', id],
    queryFn: () => taskApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTaskRequest) => taskApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useCreateNameCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: NameCardRequest) => taskApi.createNameCard(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      taskApi.updateStatus(id, status, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useApproveDeadline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, deadlineApproved }: { id: string; deadlineApproved?: string }) =>
      taskApi.approveDeadline(id, deadlineApproved),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['tasks', id] });
    },
  });
}

export function useRejectDeadline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      taskApi.rejectDeadline(id, reason),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['tasks', id] });
    },
  });
}

export function useAssignTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, adminId, visibility }: { id: string; adminId: string; visibility?: TaskVisibility }) =>
      taskApi.assignTask(id, adminId, visibility),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useTakeTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.takeTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useClaimTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.claimTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useSubmitResult() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SubmitResultRequest }) =>
      taskApi.submitResult(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useUserApproveTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.userApproveTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useUserRequestChanges() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, feedback }: { id: string; feedback?: string }) =>
      taskApi.userRequestChanges(id, feedback),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useUserTasks() {
  return useQuery({
    queryKey: ['user-tasks'],
    queryFn: () => taskApi.getUserTasks(),
  });
}

export function useComments(taskId: string) {
  return useQuery({
    queryKey: ['comments', taskId],
    queryFn: () => commentApi.getByTask(taskId),
    enabled: !!taskId,
  });
}

export function useCreateComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCommentRequest) => commentApi.create(data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['comments', vars.taskId] }),
  });
}

export function useResolveComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => commentApi.resolve(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comments'] }),
  });
}

export function useRequestUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      taskApi.requestUpdate(id, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useSetVisibility() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, visibility }: { id: string; visibility: TaskVisibility }) =>
      taskApi.setVisibility(id, visibility),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useTaskMessages(taskId: string) {
  return useQuery({
    queryKey: ['messages', taskId],
    queryFn: () => messageApi.getByTask(taskId),
    enabled: !!taskId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SendMessageRequest) => messageApi.send(data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['messages', vars.taskId] }),
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationApi.getAll(),
  });
}

export function useUnreadNotifications() {
  return useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => notificationApi.getUnread(),
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: () => notificationApi.getUnreadCount(),
    refetchInterval: 10000,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

export function useTaskFiles(taskId: string) {
  return useQuery({
    queryKey: ['task-files', taskId],
    queryFn: () => taskApi.getTaskFiles(taskId),
    enabled: !!taskId,
  });
}

export function useAddTaskFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: AddFileRequest }) =>
      taskApi.addTaskFile(taskId, data),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['task-files', vars.taskId] }),
  });
}

export function useMarkFilesOld() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.markFilesOld(taskId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['task-files', vars] });
      qc.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useAvailableTasks() {
  return useQuery({
    queryKey: ['available-tasks'],
    queryFn: () => taskApi.getAvailableTasks(),
  });
}

export function usePublicTasks() {
  return useQuery({
    queryKey: ['public-tasks'],
    queryFn: () => taskApi.getPublicTasks(),
  });
}

export function useApproveUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.approveUpdate(taskId),
    onSuccess: (_, taskId) => {
      qc.invalidateQueries({ queryKey: ['tasks', taskId] });
      qc.invalidateQueries({ queryKey: ['task-files', taskId] });
    },
  });
}

export function useRejectUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, reason }: { taskId: string; reason?: string }) =>
      taskApi.rejectUpdate(taskId, reason),
    onSuccess: (_, { taskId }) => {
      qc.invalidateQueries({ queryKey: ['tasks', taskId] });
      qc.invalidateQueries({ queryKey: ['task-files', taskId] });
    },
  });
}
