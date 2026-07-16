import type { Request } from 'express';

export type AuthUser = {
  userId: string;
  role: 'ADMIN' | 'MODERATOR';
};

export type AuthedRequest = Request & { user?: AuthUser };
