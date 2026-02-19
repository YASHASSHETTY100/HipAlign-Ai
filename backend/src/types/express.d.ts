import type { Role } from "@prisma/client";

declare global {
  namespace Express {
    interface UserContext {
      id: string;
      role: Role;
    }
    interface Request {
      user?: UserContext;
      requestId?: string;
      id?: string;
      log?: {
        error: (...args: unknown[]) => void;
      };
    }
  }
}

export {};
