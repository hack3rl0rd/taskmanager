import api from './api';
import type { Message, SendMessageRequest } from '@/types';

export const messageApi = {
  getByTask: (taskId: string) =>
    api.get<Message[]>(`/messages/task/${taskId}`).then((r) => r.data),

  send: (data: SendMessageRequest) =>
    api.post<Message>('/messages', data).then((r) => r.data),
};
