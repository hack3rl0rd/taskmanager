import api from './api';
import type { LoginRequest, LoginResponse, CreateUserRequest, User } from '@/types';

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then((r) => r.data),

  getMe: () =>
    api.get<User>('/auth/me').then((r) => r.data),

  getUsers: () =>
    api.get<User[]>('/users').then((r) => r.data),

  createUser: (data: CreateUserRequest) =>
    api.post<User>('/users', data).then((r) => r.data),

  deleteUser: (id: string) =>
    api.delete(`/users/${id}`).then((r) => r.data),
};
