export type Role = 'ADMIN' | 'ADMIN_LEADER' | 'USER';

export type TaskType = 'NORMAL' | 'NAME_CARD';

export type TaskStatus =
  | 'PENDING_REVIEW'
  | 'DEADLINE_REJECTED'
  | 'DEADLINE_APPROVED'
  | 'AVAILABLE'
  | 'IN_PROGRESS'
  | 'WAITING_UPDATE'
  | 'WAITING_ADMIN_REVIEW'
  | 'SUBMITTED'
  | 'REVIEW'
  | 'COMPLETED';

export type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export type TaskVisibility = 'PRIVATE' | 'PUBLIC';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface Task {
  id: string;
  taskNumber?: number;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  deadlineRequested: string;
  deadlineApproved?: string;
  createdBy: User;
  assignedAdmin?: User;
  assignedBy?: User;
  attachments: Attachment[];
  result?: TaskResult;
  createdAt: string;
  updatedAt?: string;
  feedback?: string;
  visibility?: TaskVisibility;
  visibilityReason?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export type MessageType =
  | 'TEXT'
  | 'DEADLINE_PROPOSAL'
  | 'DEADLINE_ACCEPTED'
  | 'DEADLINE_REJECTED'
  | 'FILE_REQUEST'
  | 'TASK_UPDATE';

export interface Message {
  id: string;
  taskId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  content: string;
  type: MessageType;
  metadata?: string;
  timestamp: string;
}

export type NotificationType =
  | 'NEW_TASK'
  | 'TASK_UPDATED'
  | 'DEADLINE_REJECTED'
  | 'DEADLINE_APPROVED'
  | 'CHAT_MESSAGE'
  | 'TASK_ASSIGNED'
  | 'TASK_CLAIMED'
  | 'TASK_COMPLETED'
  | 'UPDATE_REQUESTED'
  | 'DEADLINE_PROPOSAL';

export interface Notification {
  id: string;
  userId: string;
  content: string;
  type: NotificationType;
  taskId?: string;
  taskTitle?: string;
  isRead: boolean;
  createdAt: string;
}

export type TaskFileType = 'FILE' | 'LINK';

export interface TaskFile {
  id: string;
  taskId: string;
  type: TaskFileType;
  url?: string;
  filePath?: string;
  fileName?: string;
  description: string;
  uploadedBy: string;
  isNew: boolean;
  isPending: boolean;
  size: number;
  uploadedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  content: string;
  author?: User;
  userId?: string;
  startOffset?: number;
  endOffset?: number;
  parentId?: string;
  resolved: boolean;
  replies?: Comment[];
  createdAt: string;
}

export interface TaskResult {
  id: string;
  resultText: string;
  files: Attachment[];
  githubLink?: string;
  submittedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user?: User;
}

export interface FileItem {
  type: 'FILE' | 'LINK';
  file?: File;
  url?: string;
  description: string;
  fileName?: string;
  size?: number;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  deadlineRequested: string;
  priority: TaskPriority;
  type?: TaskType;
  files?: File[];
  fileItems?: FileItem[];
}

export interface NameCardRequest {
  fullName: string;
  position: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  designNotes?: string;
  logo?: File;
}

export interface CreateCommentRequest {
  taskId: string;
  content: string;
  startOffset?: number;
  endOffset?: number;
  parentId?: string;
}

export interface SubmitResultRequest {
  resultText: string;
  file?: File;
  githubLink?: string;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: Role;
}

export interface SendMessageRequest {
  taskId: string;
  content: string;
  type?: MessageType;
  metadata?: string;
}

export interface AddFileRequest {
  taskId: string;
  type: TaskFileType;
  url?: string;
  filePath?: string;
  fileName?: string;
  description: string;
  size?: number;
}
