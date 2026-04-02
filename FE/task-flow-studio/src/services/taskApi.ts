import api from './api';
import type { Task, CreateTaskRequest, SubmitResultRequest, NameCardRequest, TaskFile, AddFileRequest, TaskVisibility } from '@/types';

export const taskApi = {
  getAll: (params?: { status?: string; priority?: string; search?: string }) =>
    api.get<Task[]>('/tasks', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Task>(`/tasks/${id}`).then((r) => r.data),

  create: (data: CreateTaskRequest) =>
    api.post<Task>('/tasks', {
      title: data.title,
      description: data.description,
      deadlineRequested: data.deadlineRequested,
      priority: data.priority,
      type: data.type || 'NORMAL',
    }).then((r) => r.data),

  createNameCard: (data: NameCardRequest) =>
    api.post<Task>('/name-card-requests', {
      fullName: data.fullName,
      position: data.position,
      company: data.company,
      phone: data.phone,
      email: data.email,
      address: data.address,
      designNotes: data.designNotes,
    }).then((r) => r.data),

  updateStatus: (id: string, status: string, reason?: string) =>
    api.patch<Task>(`/tasks/${id}/status`, { status, reason }).then((r) => r.data),

  approveDeadline: (id: string, deadlineApproved?: string) =>
    api
      .patch<Task>(`/tasks/${id}/status`, {
        status: 'DEADLINE_APPROVED',
        ...(deadlineApproved && { deadlineApproved }),
      })
      .then((r) => r.data),

  rejectDeadline: (id: string, reason?: string) =>
    api
      .patch<Task>(`/tasks/${id}/status`, { status: 'DEADLINE_REJECTED', reason })
      .then((r) => r.data),

  assignTask: (id: string, adminId: string, visibility: TaskVisibility = 'PRIVATE') =>
    api.patch<Task>(`/tasks/${id}/assign`, { adminId, visibility }).then((r) => r.data),

  takeTask: (id: string) =>
    api.patch<Task>(`/tasks/${id}/take`).then((r) => r.data),

  claimTask: (id: string) =>
    api.patch<Task>(`/tasks/${id}/claim`).then((r) => r.data),

  submitResult: (id: string, data: SubmitResultRequest) =>
    api.post<Task>(`/tasks/${id}/result`, {
      resultText: data.resultText,
      githubLink: data.githubLink,
    }).then((r) => r.data),

  userApproveTask: (id: string) =>
    api.post<Task>(`/tasks/${id}/approve`).then((r) => r.data),

  userRequestChanges: (id: string, feedback?: string) =>
    api.post<Task>(`/tasks/${id}/request-changes`, { feedback }).then((r) => r.data),

  requestUpdate: (id: string, reason: string) =>
    api.post<Task>(`/tasks/${id}/request-update`, { reason }).then((r) => r.data),

  setVisibility: (id: string, visibility: TaskVisibility) =>
    api.patch<Task>(`/tasks/${id}/visibility`, { visibility }).then((r) => r.data),

  getUserTasks: () =>
    api.get<Task[]>('/tasks/user-tasks').then((r) => r.data),

  getAvailableTasks: () =>
    api.get<Task[]>('/tasks/available').then((r) => r.data),

  getPublicTasks: () =>
    api.get<Task[]>('/tasks/public').then((r) => r.data),

  getTaskFiles: (taskId: string) =>
    api.get<TaskFile[]>(`/tasks/${taskId}/files`).then((r) => r.data),

  addTaskFile: (taskId: string, data: AddFileRequest) =>
    api.post<TaskFile>(`/tasks/${taskId}/files`, data).then((r) => r.data),

  markFilesOld: (taskId: string) =>
    api.patch(`/tasks/${taskId}/files/mark-old`).then((r) => r.data),

  /** USER: after uploading files while task is WAITING_UPDATE, notifies admin and sets status back to IN_PROGRESS */
  userFinishTaskFileUpdate: (taskId: string) =>
    api.post<Task>(`/tasks/${taskId}/update-files`).then((r) => r.data),

  /** USER: add files to an IN_PROGRESS task → goes through admin review */
  addFilesWithReview: (taskId: string, data: AddFileRequest) =>
    api.post<TaskFile>(`/tasks/${taskId}/add-files`, data).then((r) => r.data),

  /** ADMIN: approve files added by user to an IN_PROGRESS task */
  approveUpdate: (taskId: string) =>
    api.put<Task>(`/tasks/${taskId}/approve-update`).then((r) => r.data),

  /** ADMIN: reject files added by user to an IN_PROGRESS task */
  rejectUpdate: (taskId: string, reason?: string) =>
    api.put<Task>(`/tasks/${taskId}/reject-update`, reason ? { reason } : {}).then((r) => r.data),
};
