import api from './api';
import type { Comment, CreateCommentRequest } from '@/types';

export const commentApi = {
  getByTask: (taskId: string) =>
    api.get<Comment[]>(`/comments/task/${taskId}`).then((r) => r.data),

  create: (data: CreateCommentRequest) =>
    api.post<Comment>('/comments', data).then((r) => r.data),

  resolve: (id: string) =>
    api.patch<Comment>(`/comments/${id}/resolve`).then((r) => r.data),
};
