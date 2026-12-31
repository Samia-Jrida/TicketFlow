import type { UserRole } from "@/contexts/auth-context"

export const ROLE_LABELS: Record<UserRole, string> = {
  employee: "Employé",
  technician: "Technicien",
  admin: "Administrateur",
}

export const ROLE_BADGES: Record<UserRole, string> = {
  employee: "bg-green-100 text-green-700",
  technician: "bg-blue-100 text-blue-700",
  admin: "bg-purple-100 text-purple-700",
}
