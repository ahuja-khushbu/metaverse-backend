import type { UserRole } from "../types/index.js";
const priority: Record<UserRole, number> = { user: 1, vendor: 2, admin: 3 };
export function roleAtLeast(role: UserRole, min: UserRole) {
  return priority[role] >= priority[min];
}
