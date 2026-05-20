import type { SessionUser } from "@/lib/types";

export const localUsers: Array<SessionUser & { password: string }> = [
  {
    name: "System Admin",
    email: "admin@careaxis.local",
    password: "admin123",
    role: "Admin",
  },
  {
    name: "Dr. Maya Khan",
    email: "doctor@careaxis.local",
    password: "doctor123",
    role: "Doctor",
  },
  {
    name: "Nurse Aisha",
    email: "nurse@careaxis.local",
    password: "nurse123",
    role: "Nurse",
  },
  {
    name: "Front Desk",
    email: "reception@careaxis.local",
    password: "reception123",
    role: "Receptionist",
  },
];
