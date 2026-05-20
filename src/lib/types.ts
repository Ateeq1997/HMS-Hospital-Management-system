export type Priority = "critical" | "high" | "medium" | "low";

export type UserRole = "Admin" | "Doctor" | "Nurse" | "Receptionist";

export interface SessionUser {
  name: string;
  email: string;
  role: UserRole;
}

export type PatientStatus = "Admitted" | "Under Observation" | "Discharged";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  onDuty: boolean;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  condition: string;
  department: string;
  status: PatientStatus;
  admittedAt: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface Bill {
  id: string;
  patientName: string;
  amount: number;
  method: "Cash" | "Card" | "Insurance";
  status: "Paid" | "Pending";
  date: string;
}

export interface MedicalRecord {
  id: string;
  patientName: string;
  diagnosis: string;
  treatment: string;
  doctor: string;
  updatedAt: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  medicine: string;
  dosage: string;
  notes: string;
  doctor: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface EmergencyAlert {
  id: string;
  area: string;
  code: string;
  level: Priority;
  active: boolean;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  staffCount: number;
  occupancy: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role: "Doctor" | "Nurse" | "Admin";
  message: string;
  time: string;
}

export interface StatCard {
  title: string;
  value: string;
  delta: string;
  trend: "up" | "down";
}

export interface Bed {
  id: string;
  ward: string;
  type: "ICU" | "General" | "Emergency";
  occupied: boolean;
  patientName?: string;
}

export interface LabReport {
  id: string;
  patientName: string;
  testName: string;
  requestedBy: string;
  status: "Pending" | "Processing" | "Completed";
  requestedAt: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  module: string;
  time: string;
}
