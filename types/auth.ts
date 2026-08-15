// path: types/auth.ts
import type { User, Session } from "@supabase/supabase-js";
import type { AdminRole } from "@/types/database";

export type { AdminRole };

export interface Admin {
  id: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
}

export interface AdminSession {
  user: User;
  session: Session;
  admin: Admin;
}

export interface LoginCredentials {
  email: string;
  password: string;
}