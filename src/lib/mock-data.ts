import {
  type Appointment,
  type AuditEvent,
  type Bed,
  type Bill,
  type ChatMessage,
  type Department,
  type Doctor,
  type EmergencyAlert,
  type LabReport,
  type MedicalRecord,
  type NotificationItem,
  type Patient,
  type Prescription,
  type StatCard,
} from "@/lib/types";

export const doctors: Doctor[] = [
  { id: "D-101", name: "Dr. Maya Khan", specialty: "Cardiology", onDuty: true },
  { id: "D-102", name: "Dr. Arif Rahman", specialty: "Neurology", onDuty: true },
  { id: "D-103", name: "Dr. Sara Iqbal", specialty: "Orthopedics", onDuty: false },
  { id: "D-104", name: "Dr. Omer Malik", specialty: "Emergency", onDuty: true },
];

export const initialPatients: Patient[] = [
  {
    id: "P-2001",
    name: "Emma Wilson",
    age: 39,
    gender: "Female",
    condition: "Post-op Monitoring",
    department: "Surgery",
    status: "Under Observation",
    admittedAt: "2026-05-19",
  },
  {
    id: "P-2002",
    name: "Daniel Gray",
    age: 58,
    gender: "Male",
    condition: "Arrhythmia",
    department: "Cardiology",
    status: "Admitted",
    admittedAt: "2026-05-17",
  },
  {
    id: "P-2003",
    name: "Nina Patel",
    age: 28,
    gender: "Female",
    condition: "Migraine",
    department: "Neurology",
    status: "Discharged",
    admittedAt: "2026-05-15",
  },
  {
    id: "P-2004",
    name: "Michael Brown",
    age: 46,
    gender: "Male",
    condition: "Fracture Recovery",
    department: "Orthopedics",
    status: "Admitted",
    admittedAt: "2026-05-18",
  },
];

export const initialAppointments: Appointment[] = [
  {
    id: "A-8801",
    patientName: "Emma Wilson",
    doctorName: "Dr. Maya Khan",
    department: "Cardiology",
    date: "2026-05-21",
    time: "10:00 AM",
    status: "Scheduled",
  },
  {
    id: "A-8802",
    patientName: "Daniel Gray",
    doctorName: "Dr. Arif Rahman",
    department: "Neurology",
    date: "2026-05-22",
    time: "11:30 AM",
    status: "Completed",
  },
  {
    id: "A-8803",
    patientName: "Nina Patel",
    doctorName: "Dr. Sara Iqbal",
    department: "Orthopedics",
    date: "2026-05-22",
    time: "01:15 PM",
    status: "Cancelled",
  },
  {
    id: "A-8804",
    patientName: "Michael Brown",
    doctorName: "Dr. Omer Malik",
    department: "Emergency",
    date: "2026-05-23",
    time: "03:00 PM",
    status: "Scheduled",
  },
];

export const initialBills: Bill[] = [
  {
    id: "B-5001",
    patientName: "Emma Wilson",
    amount: 1340,
    method: "Insurance",
    status: "Pending",
    date: "2026-05-19",
  },
  {
    id: "B-5002",
    patientName: "Daniel Gray",
    amount: 940,
    method: "Card",
    status: "Paid",
    date: "2026-05-18",
  },
  {
    id: "B-5003",
    patientName: "Nina Patel",
    amount: 420,
    method: "Cash",
    status: "Paid",
    date: "2026-05-16",
  },
];

export const records: MedicalRecord[] = [
  {
    id: "MR-701",
    patientName: "Emma Wilson",
    diagnosis: "Atrial Flutter",
    treatment: "Medication and telemetry",
    doctor: "Dr. Maya Khan",
    updatedAt: "2026-05-19",
  },
  {
    id: "MR-702",
    patientName: "Michael Brown",
    diagnosis: "Tibia Fracture",
    treatment: "Surgery and physiotherapy",
    doctor: "Dr. Sara Iqbal",
    updatedAt: "2026-05-18",
  },
  {
    id: "MR-703",
    patientName: "Daniel Gray",
    diagnosis: "Transient Ischemic Attack",
    treatment: "Neurological follow-up",
    doctor: "Dr. Arif Rahman",
    updatedAt: "2026-05-17",
  },
];

export const initialPrescriptions: Prescription[] = [
  {
    id: "RX-1001",
    patientName: "Emma Wilson",
    medicine: "Metoprolol",
    dosage: "50 mg daily",
    notes: "Monitor blood pressure daily",
    doctor: "Dr. Maya Khan",
  },
  {
    id: "RX-1002",
    patientName: "Daniel Gray",
    medicine: "Aspirin",
    dosage: "75 mg daily",
    notes: "Take after meals",
    doctor: "Dr. Arif Rahman",
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "N-1",
    title: "Lab Result Ready",
    message: "CBC report for Emma Wilson has been uploaded.",
    time: "09:42",
    read: false,
  },
  {
    id: "N-2",
    title: "OT Slot Confirmed",
    message: "Surgery room 3 booked for 02:00 PM.",
    time: "08:15",
    read: true,
  },
  {
    id: "N-3",
    title: "Insurance Approval",
    message: "Claim B-5001 requires additional documents.",
    time: "Yesterday",
    read: false,
  },
];

export const initialAlerts: EmergencyAlert[] = [
  { id: "E-1", area: "ICU Wing", code: "Code Blue", level: "critical", active: true },
  { id: "E-2", area: "Ward B", code: "Code Red", level: "high", active: false },
  { id: "E-3", area: "Pharmacy", code: "Supply Alert", level: "medium", active: true },
];

export const departments: Department[] = [
  { id: "DEP-11", name: "Cardiology", head: "Dr. Maya Khan", staffCount: 18, occupancy: 86 },
  { id: "DEP-12", name: "Neurology", head: "Dr. Arif Rahman", staffCount: 14, occupancy: 71 },
  { id: "DEP-13", name: "Orthopedics", head: "Dr. Sara Iqbal", staffCount: 16, occupancy: 79 },
  { id: "DEP-14", name: "Emergency", head: "Dr. Omer Malik", staffCount: 21, occupancy: 92 },
];

export const initialMessages: ChatMessage[] = [
  {
    id: "M-1",
    sender: "Nurse Aisha",
    role: "Nurse",
    message: "Patient P-2002 is ready for ECG review.",
    time: "09:30",
  },
  {
    id: "M-2",
    sender: "Dr. Maya Khan",
    role: "Doctor",
    message: "Please move Emma to telemetry bed 4.",
    time: "09:34",
  },
  {
    id: "M-3",
    sender: "Admin Desk",
    role: "Admin",
    message: "Insurance desk needs signed discharge summary.",
    time: "09:42",
  },
];

export const revenueTrend = [
  { month: "Jan", revenue: 45000, visits: 980 },
  { month: "Feb", revenue: 52000, visits: 1100 },
  { month: "Mar", revenue: 61000, visits: 1240 },
  { month: "Apr", revenue: 58000, visits: 1190 },
  { month: "May", revenue: 67000, visits: 1330 },
  { month: "Jun", revenue: 72000, visits: 1410 },
];

export const departmentLoad = [
  { name: "Cardiology", value: 32 },
  { name: "Neurology", value: 19 },
  { name: "Orthopedics", value: 24 },
  { name: "Emergency", value: 25 },
];

export const topStats: StatCard[] = [
  { title: "Today Patients", value: "1,284", delta: "+8.2%", trend: "up" },
  { title: "Appointments", value: "326", delta: "+3.1%", trend: "up" },
  { title: "Avg Waiting Time", value: "18m", delta: "-5.4%", trend: "down" },
  { title: "Revenue (MTD)", value: "$267k", delta: "+10.7%", trend: "up" },
];

export const initialBeds: Bed[] = [
  { id: "BED-ICU-01", ward: "ICU", type: "ICU", occupied: true, patientName: "Emma Wilson" },
  { id: "BED-ICU-02", ward: "ICU", type: "ICU", occupied: false },
  { id: "BED-GEN-11", ward: "Ward A", type: "General", occupied: true, patientName: "Daniel Gray" },
  { id: "BED-GEN-12", ward: "Ward A", type: "General", occupied: false },
  { id: "BED-ER-03", ward: "Emergency", type: "Emergency", occupied: true, patientName: "Michael Brown" },
];

export const initialLabReports: LabReport[] = [
  {
    id: "LAB-301",
    patientName: "Emma Wilson",
    testName: "CBC",
    requestedBy: "Dr. Maya Khan",
    status: "Completed",
    requestedAt: "2026-05-20 09:00",
  },
  {
    id: "LAB-302",
    patientName: "Daniel Gray",
    testName: "Lipid Profile",
    requestedBy: "Dr. Arif Rahman",
    status: "Processing",
    requestedAt: "2026-05-20 09:40",
  },
  {
    id: "LAB-303",
    patientName: "Nina Patel",
    testName: "MRI Brain",
    requestedBy: "Dr. Arif Rahman",
    status: "Pending",
    requestedAt: "2026-05-20 10:10",
  },
];

export const initialAuditTrail: AuditEvent[] = [
  {
    id: "AUD-1",
    actor: "Admin Desk",
    action: "Updated insurance status for B-5001",
    module: "Billing",
    time: "09:15",
  },
  {
    id: "AUD-2",
    actor: "Dr. Maya Khan",
    action: "Added prescription RX-1001",
    module: "Prescriptions",
    time: "09:44",
  },
  {
    id: "AUD-3",
    actor: "Nurse Aisha",
    action: "Marked bed BED-ICU-02 as occupied",
    module: "Bed Management",
    time: "10:02",
  },
];
