import type { User, Role } from '@/types';

export function decodeJwtToken(token: string): User | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const role = payload.role as Role | undefined;
    if (!role) return null;
    return {
      id: payload.id || payload.sub,
      email: payload.email || payload.sub,
      name: payload.name ?? '',
      role,
      createdAt: payload.iat ? new Date(payload.iat * 1000).toISOString() : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function encodeJwtPayload(payload: object): string {
  return btoa(JSON.stringify(payload));
}
