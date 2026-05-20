"use client";

import { motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  BedDouble,
  Bell,
  Building2,
  CalendarDays,
  CalendarCheck2,
  ClipboardList,
  CreditCard,
  Download,
  FileText,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
  RefreshCcw,
  Search,
  ShieldAlert,
  ShieldUser,
  SquareActivity,
  Stethoscope,
  Syringe,
  UserRound,
  Users,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  departmentLoad,
  departments,
  doctors,
  initialAuditTrail,
  initialAlerts,
  initialAppointments,
  initialBeds,
  initialBills,
  initialLabReports,
  initialMessages,
  initialNotifications,
  initialPatients,
  initialPrescriptions,
  records,
  revenueTrend,
  topStats,
} from "@/lib/mock-data";
import type {
  Appointment,
  AuditEvent,
  Bed,
  Bill,
  ChatMessage,
  EmergencyAlert,
  LabReport,
  NotificationItem,
  Patient,
  Prescription,
  SessionUser,
  UserRole,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const modules = [
  { id: "overview", label: "Doctor Dashboard", icon: LayoutDashboard },
  { id: "patients", label: "Patient Management", icon: Users },
  { id: "appointments", label: "Appointment Booking", icon: CalendarCheck2 },
  { id: "scheduler", label: "Scheduler", icon: CalendarDays },
  { id: "beds", label: "Bed Management", icon: BedDouble },
  { id: "labs", label: "Lab Reports", icon: FlaskConical },
  { id: "billing", label: "Billing System", icon: CreditCard },
  { id: "records", label: "Medical Records", icon: FileText },
  { id: "prescriptions", label: "Prescription UI", icon: Syringe },
  { id: "analytics", label: "Analytics Dashboard", icon: Activity },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "admin", label: "Admin Panel", icon: ShieldAlert },
  { id: "departments", label: "Department Management", icon: Building2 },
  { id: "alerts", label: "Emergency Alerts", icon: AlertOctagon },
  { id: "chat", label: "Chat System UI", icon: MessageSquare },
  { id: "audit", label: "Audit Timeline", icon: SquareActivity },
] as const;

const roleAccess: Record<UserRole, (typeof modules)[number]["id"][]> = {
  Admin: modules.map((module) => module.id),
  Doctor: ["overview", "patients", "appointments", "scheduler", "labs", "records", "prescriptions", "chat", "alerts"],
  Nurse: ["overview", "patients", "appointments", "scheduler", "beds", "labs", "alerts", "chat", "notifications"],
  Receptionist: ["patients", "appointments", "scheduler", "billing", "notifications", "chat"],
};

const defaultPageSize = 4;

function paginate<T>(items: T[], page: number, size = defaultPageSize) {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
}

export function HMSDashboard({
  initialRole,
  userName,
}: {
  initialRole: SessionUser["role"];
  userName: string;
}) {
  const [activeModule, setActiveModule] = useState<(typeof modules)[number]["id"]>("overview");
  const [currentRole] = useState<UserRole>(initialRole);
  const [search, setSearch] = useState("");
  const [patientPage, setPatientPage] = useState(1);
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [patientPageSize, setPatientPageSize] = useState(defaultPageSize);
  const [appointmentPageSize, setAppointmentPageSize] = useState(defaultPageSize);
  const [patientStatusFilter, setPatientStatusFilter] = useState<Patient["status"] | "All">("All");
  const [appointmentStatusFilter, setAppointmentStatusFilter] =
    useState<Appointment["status"] | "All">("All");
  const [draggingAppointmentId, setDraggingAppointmentId] = useState<string | null>(null);
  const [startMonth, setStartMonth] = useState(revenueTrend[0]?.month ?? "Jan");
  const [endMonth, setEndMonth] = useState(revenueTrend[revenueTrend.length - 1]?.month ?? "Jun");
  const idSequence = useRef(10000);

  const patientStore = useLocalStorage<Patient[]>("hms-patients", initialPatients);
  const appointmentStore = useLocalStorage<Appointment[]>("hms-appointments", initialAppointments);
  const billStore = useLocalStorage<Bill[]>("hms-bills", initialBills);
  const rxStore = useLocalStorage<Prescription[]>("hms-rx", initialPrescriptions);
  const notificationStore = useLocalStorage<NotificationItem[]>("hms-notifications", initialNotifications);
  const alertStore = useLocalStorage<EmergencyAlert[]>("hms-alerts", initialAlerts);
  const chatStore = useLocalStorage<ChatMessage[]>("hms-chat", initialMessages);
  const bedStore = useLocalStorage<Bed[]>("hms-beds", initialBeds);
  const labStore = useLocalStorage<LabReport[]>("hms-labs", initialLabReports);
  const auditStore = useLocalStorage<AuditEvent[]>("hms-audit", initialAuditTrail);

  const [patientForm, setPatientForm] = useState({
    name: "",
    age: "",
    condition: "",
    department: "General",
  });
  const [appointmentForm, setAppointmentForm] = useState({
    patientName: "",
    doctorName: doctors[0]?.name ?? "",
    department: "",
    date: new Date().toISOString().slice(0, 10),
    time: "",
  });
  const [rxForm, setRxForm] = useState({
    patientName: "",
    medicine: "",
    dosage: "",
    notes: "",
  });
  const [chatDraft, setChatDraft] = useState("");

  const ready =
    patientStore.ready &&
    appointmentStore.ready &&
    billStore.ready &&
    rxStore.ready &&
    notificationStore.ready &&
    alertStore.ready &&
    chatStore.ready &&
    bedStore.ready &&
    labStore.ready &&
    auditStore.ready;

  const visibleModules = useMemo(
    () => modules.filter((module) => roleAccess[currentRole].includes(module.id)),
    [currentRole],
  );

  const effectiveModule =
    visibleModules.find((module) => module.id === activeModule)?.id ??
    visibleModules[0]?.id ??
    "overview";

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patientStore.value.filter(
      (item) =>
        (patientStatusFilter === "All" || item.status === patientStatusFilter) &&
        (!query ||
          item.name.toLowerCase().includes(query) ||
          item.department.toLowerCase().includes(query) ||
          item.condition.toLowerCase().includes(query)),
    );
  }, [patientStatusFilter, patientStore.value, search]);

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return appointmentStore.value.filter(
      (item) =>
        (appointmentStatusFilter === "All" || item.status === appointmentStatusFilter) &&
        (!query ||
          item.patientName.toLowerCase().includes(query) ||
          item.doctorName.toLowerCase().includes(query) ||
          item.department.toLowerCase().includes(query)),
    );
  }, [appointmentStatusFilter, appointmentStore.value, search]);

  const monthOptions = useMemo(() => revenueTrend.map((item) => item.month), []);
  const filteredRevenueTrend = useMemo(() => {
    const startIndex = Math.max(0, monthOptions.indexOf(startMonth));
    const endIndex = Math.max(startIndex, monthOptions.indexOf(endMonth));
    return revenueTrend.slice(startIndex, endIndex + 1);
  }, [endMonth, monthOptions, startMonth]);

  const schedulerDays = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const next = new Date();
        next.setDate(next.getDate() + i);
        return next.toISOString().slice(0, 10);
      }),
    [],
  );

  const patientPages = Math.max(1, Math.ceil(filteredPatients.length / patientPageSize));
  const appointmentPages = Math.max(1, Math.ceil(filteredAppointments.length / appointmentPageSize));

  const safePatientPage = Math.min(patientPage, patientPages);
  const safeAppointmentPage = Math.min(appointmentPage, appointmentPages);

  const patientRows = paginate(filteredPatients, safePatientPage, patientPageSize);
  const appointmentRows = paginate(filteredAppointments, safeAppointmentPage, appointmentPageSize);

  const nextId = (prefix: string) => {
    idSequence.current += 1;
    return `${prefix}${idSequence.current}`;
  };

  const logAudit = (action: string, module: string) => {
    const nextEvent: AuditEvent = {
      id: nextId("AUD-"),
      actor: currentRole,
      action,
      module,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    auditStore.setValue([nextEvent, ...auditStore.value].slice(0, 60));
  };

  const addPatient = () => {
    if (!patientForm.name || !patientForm.age || !patientForm.condition) {
      toast.error("Please complete all required patient fields.");
      return;
    }
    const newPatient: Patient = {
      id: nextId("P-"),
      name: patientForm.name,
      age: Number(patientForm.age),
      gender: "Other",
      condition: patientForm.condition,
      department: patientForm.department,
      status: "Admitted",
      admittedAt: new Date().toISOString().slice(0, 10),
    };
    patientStore.setValue([newPatient, ...patientStore.value]);
    setPatientForm({ name: "", age: "", condition: "", department: "General" });
    logAudit(`Admitted patient ${newPatient.name}`, "Patient Management");
    toast.success("Patient admitted successfully.");
  };

  const bookAppointment = () => {
    if (
      !appointmentForm.patientName ||
      !appointmentForm.doctorName ||
      !appointmentForm.department ||
      !appointmentForm.date ||
      !appointmentForm.time
    ) {
      toast.error("Please complete all appointment fields.");
      return;
    }
    const newAppointment: Appointment = {
      id: nextId("A-"),
      patientName: appointmentForm.patientName,
      doctorName: appointmentForm.doctorName,
      department: appointmentForm.department,
      date: appointmentForm.date,
      time: appointmentForm.time,
      status: "Scheduled",
    };
    appointmentStore.setValue([newAppointment, ...appointmentStore.value]);
    setAppointmentForm({
      patientName: "",
      doctorName: doctors[0]?.name ?? "",
      department: "",
      date: new Date().toISOString().slice(0, 10),
      time: "",
    });
    logAudit(`Booked appointment ${newAppointment.id}`, "Appointment Booking");
    toast.success("Appointment booked.");
  };

  const addPrescription = () => {
    if (!rxForm.patientName || !rxForm.medicine || !rxForm.dosage) {
      toast.error("Patient, medicine and dosage are required.");
      return;
    }
    const newRx: Prescription = {
      id: nextId("RX-"),
      patientName: rxForm.patientName,
      medicine: rxForm.medicine,
      dosage: rxForm.dosage,
      notes: rxForm.notes,
      doctor: "Dr. Assigned",
    };
    rxStore.setValue([newRx, ...rxStore.value]);
    setRxForm({ patientName: "", medicine: "", dosage: "", notes: "" });
    logAudit(`Created prescription ${newRx.id}`, "Prescription UI");
    toast.success("Prescription saved.");
  };

  const markNotificationRead = (id: string) => {
    notificationStore.setValue(
      notificationStore.value.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    );
    logAudit(`Marked notification ${id} as read`, "Notifications");
    toast.success("Notification marked as read.");
  };

  const markAllNotificationsRead = () => {
    notificationStore.setValue(notificationStore.value.map((item) => ({ ...item, read: true })));
    logAudit("Marked all notifications as read", "Notifications");
    toast.success("All notifications marked as read.");
  };

  const toggleAlert = (id: string) => {
    alertStore.setValue(
      alertStore.value.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    );
    logAudit(`Toggled emergency alert ${id}`, "Emergency Alerts");
    toast.success("Alert status updated.");
  };

  const updateAppointmentStatus = (id: string, status: Appointment["status"]) => {
    appointmentStore.setValue(
      appointmentStore.value.map((item) =>
        item.id === id ? { ...item, status } : item,
      ),
    );
    logAudit(`Updated appointment ${id} to ${status}`, "Appointment Booking");
    toast.success(`Appointment set to ${status}.`);
  };

  const moveAppointmentToDate = (id: string, date: string) => {
    appointmentStore.setValue(
      appointmentStore.value.map((item) => (item.id === id ? { ...item, date } : item)),
    );
    logAudit(`Moved appointment ${id} to ${date}`, "Scheduler");
    toast.success("Appointment moved on scheduler.");
  };

  const toggleBillPaid = (id: string) => {
    billStore.setValue(
      billStore.value.map((bill) =>
        bill.id === id
          ? { ...bill, status: bill.status === "Paid" ? "Pending" : "Paid" }
          : bill,
      ),
    );
    logAudit(`Changed bill status for ${id}`, "Billing System");
    toast.success("Billing status updated.");
  };

  const toggleBedOccupancy = (id: string) => {
    const candidate = patientStore.value.find((patient) => patient.status !== "Discharged");
    bedStore.setValue(
      bedStore.value.map((bed) =>
        bed.id === id
          ? {
              ...bed,
              occupied: !bed.occupied,
              patientName: bed.occupied ? undefined : bed.patientName ?? candidate?.name ?? "Unassigned",
            }
          : bed,
      ),
    );
    logAudit(`Toggled occupancy for ${id}`, "Bed Management");
    toast.success("Bed occupancy updated.");
  };

  const updateLabStatus = (id: string, status: LabReport["status"]) => {
    labStore.setValue(
      labStore.value.map((report) => (report.id === id ? { ...report, status } : report)),
    );
    logAudit(`Changed lab report ${id} to ${status}`, "Lab Reports");
    toast.success("Lab report status updated.");
  };

  const resetAllData = () => {
    patientStore.setValue(initialPatients);
    appointmentStore.setValue(initialAppointments);
    billStore.setValue(initialBills);
    rxStore.setValue(initialPrescriptions);
    notificationStore.setValue(initialNotifications);
    alertStore.setValue(initialAlerts);
    chatStore.setValue(initialMessages);
    bedStore.setValue(initialBeds);
    labStore.setValue(initialLabReports);
    auditStore.setValue(initialAuditTrail);
    setPatientPage(1);
    setAppointmentPage(1);
    logAudit("Reset demo dataset", "Admin Panel");
    toast.success("Demo data has been reset.");
  };

  const exportPatientsCsv = () => {
    const headers = ["id", "name", "age", "gender", "condition", "department", "status", "admittedAt"];
    const rows = filteredPatients.map((p) => [
      p.id,
      p.name,
      String(p.age),
      p.gender,
      p.condition,
      p.department,
      p.status,
      p.admittedAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "patients-export.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Patient CSV downloaded.");
  };

  const exportAnalyticsCsv = () => {
    const headers = ["month", "revenue", "visits"];
    const rows = filteredRevenueTrend.map((item) => [item.month, String(item.revenue), String(item.visits)]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "analytics-export.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics CSV downloaded.");
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const sendMessage = () => {
    if (!chatDraft.trim()) {
      toast.error("Enter a message first.");
      return;
    }
    const next: ChatMessage = {
      id: nextId("M-"),
      sender: "Admin Desk",
      role: "Admin",
      message: chatDraft.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    chatStore.setValue([...chatStore.value, next]);
    setChatDraft("");
    logAudit("Sent chat message", "Chat System UI");
    toast.success("Message sent.");
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className={cn("h-28", i > 3 && "md:col-span-2")} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-[1500px] gap-4 p-3 md:p-6">
        <aside className="hidden w-72 shrink-0 rounded-3xl border border-border/60 bg-card/70 p-4 backdrop-blur md:block">
          <div className="mb-6 px-2">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">CareAxis HMS</p>
            <h2 className="mt-1 text-xl font-semibold">Hospital Console</h2>
          </div>
          <nav className="space-y-1">
            {visibleModules.map((item) => {
              const Icon = item.icon;
              const active = item.id === effectiveModule;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition",
                    active ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                  )}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 space-y-4">
          <header className="sticky top-3 z-20 flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/80 p-3 backdrop-blur md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-semibold md:text-2xl">Hospital Management Platform</h1>
              <p className="text-sm text-muted-foreground">
                Real-time operations for doctors, staff, and administrators.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{userName}</Badge>
              <Badge variant="default">{currentRole}</Badge>
              <Button size="sm" variant="outline" onClick={resetAllData}>
                <RefreshCcw className="size-4" />
                Reset Data
              </Button>
              <Button size="sm" variant="outline" onClick={logout}>
                Logout
              </Button>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search patients, appointments..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPatientPage(1);
                    setAppointmentPage(1);
                  }}
                />
              </div>
              <ThemeToggle />
            </div>
          </header>

          <div className="flex gap-2 overflow-x-auto rounded-xl border border-border/60 bg-card/60 p-2 md:hidden">
            {visibleModules.map((item) => {
              const Icon = item.icon;
              const active = item.id === effectiveModule;
              return (
                <Button
                  key={item.id}
                  variant={active ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveModule(item.id)}
                  className="whitespace-nowrap"
                >
                  <Icon className="size-4" />
                  {item.label}
                </Button>
              );
            })}
          </div>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {topStats.map((stat, index) => (
              <MetricCard key={stat.title} stat={stat} index={index} />
            ))}
          </section>

          {effectiveModule === "overview" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardTitle>Doctor Dashboard</CardTitle>
                <CardDescription>Duty roster and specialty coverage.</CardDescription>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {doctors.map((doctor) => (
                    <motion.div
                      key={doctor.id}
                      whileHover={{ y: -3 }}
                      className="rounded-xl border border-border/60 bg-secondary/30 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{doctor.name}</p>
                        <Badge variant={doctor.onDuty ? "success" : "warning"}>
                          {doctor.onDuty ? "On Duty" : "Off Shift"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{doctor.specialty}</p>
                    </motion.div>
                  ))}
                </div>
              </Card>
              <Card>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Operational shortcuts</CardDescription>
                <div className="mt-4 space-y-2">
                  {[
                    "Start OPD Session",
                    "Approve Pending Lab Reports",
                    "View Emergency Queue",
                    "Create New Prescription",
                  ].map((item) => (
                    <Button key={item} variant="outline" className="w-full justify-start">
                      <Stethoscope className="size-4" />
                      {item}
                    </Button>
                  ))}
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "patients" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card>
                <CardTitle>Add Patient</CardTitle>
                <CardDescription>Fast admission form</CardDescription>
                <div className="mt-4 space-y-3">
                  <Input
                    placeholder="Full name"
                    value={patientForm.name}
                    onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                  />
                  <Input
                    placeholder="Age"
                    type="number"
                    value={patientForm.age}
                    onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                  />
                  <Input
                    placeholder="Condition"
                    value={patientForm.condition}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, condition: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Department"
                    value={patientForm.department}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, department: e.target.value })
                    }
                  />
                  <Button className="w-full" onClick={addPatient}>
                    <Users className="size-4" />
                    Admit Patient
                  </Button>
                </div>
              </Card>
              <Card className="xl:col-span-2">
                <CardTitle>Patient Management</CardTitle>
                <CardDescription>Responsive records with search and pagination</CardDescription>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={patientStatusFilter}
                    onChange={(e) => {
                      setPatientStatusFilter(e.target.value as Patient["status"] | "All");
                      setPatientPage(1);
                    }}
                  >
                    <option value="All">All statuses</option>
                    <option value="Admitted">Admitted</option>
                    <option value="Under Observation">Under Observation</option>
                    <option value="Discharged">Discharged</option>
                  </select>
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={patientPageSize}
                    onChange={(e) => {
                      setPatientPageSize(Number(e.target.value));
                      setPatientPage(1);
                    }}
                  >
                    <option value={4}>4 / page</option>
                    <option value={8}>8 / page</option>
                    <option value={12}>12 / page</option>
                  </select>
                  <Button size="sm" variant="outline" onClick={exportPatientsCsv}>
                    <Download className="size-4" />
                    Export CSV
                  </Button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="pb-2">ID</th>
                        <th className="pb-2">Name</th>
                        <th className="pb-2">Condition</th>
                        <th className="pb-2">Department</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patientRows.map((p) => (
                        <tr key={p.id} className="border-t border-border/60">
                          <td className="py-2">{p.id}</td>
                          <td className="py-2">{p.name}</td>
                          <td className="py-2">{p.condition}</td>
                          <td className="py-2">{p.department}</td>
                          <td className="py-2">
                            <Badge
                              variant={p.status === "Discharged" ? "secondary" : "success"}
                            >
                              {p.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Page {safePatientPage} of {patientPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPatientPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPatientPage((p) => Math.min(patientPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "appointments" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card>
                <CardTitle>Book Appointment</CardTitle>
                <CardDescription>Schedule OPD and specialist visits</CardDescription>
                <div className="mt-4 space-y-3">
                  <Input
                    placeholder="Patient name"
                    value={appointmentForm.patientName}
                    onChange={(e) =>
                      setAppointmentForm({
                        ...appointmentForm,
                        patientName: e.target.value,
                      })
                    }
                  />
                  <Input
                    placeholder="Doctor name"
                    value={appointmentForm.doctorName}
                    onChange={(e) =>
                      setAppointmentForm({
                        ...appointmentForm,
                        doctorName: e.target.value,
                      })
                    }
                  />
                  <Input
                    placeholder="Department"
                    value={appointmentForm.department}
                    onChange={(e) =>
                      setAppointmentForm({
                        ...appointmentForm,
                        department: e.target.value,
                      })
                    }
                  />
                  <Input
                    type="date"
                    value={appointmentForm.date}
                    onChange={(e) =>
                      setAppointmentForm({ ...appointmentForm, date: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Time"
                    value={appointmentForm.time}
                    onChange={(e) =>
                      setAppointmentForm({ ...appointmentForm, time: e.target.value })
                    }
                  />
                  <Button className="w-full" onClick={bookAppointment}>
                    <CalendarCheck2 className="size-4" />
                    Confirm Appointment
                  </Button>
                </div>
              </Card>
              <Card className="xl:col-span-2">
                <CardTitle>Appointment Queue</CardTitle>
                <CardDescription>Filterable bookings with status tracking</CardDescription>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={appointmentStatusFilter}
                    onChange={(e) => {
                      setAppointmentStatusFilter(
                        e.target.value as Appointment["status"] | "All",
                      );
                      setAppointmentPage(1);
                    }}
                  >
                    <option value="All">All statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={appointmentPageSize}
                    onChange={(e) => {
                      setAppointmentPageSize(Number(e.target.value));
                      setAppointmentPage(1);
                    }}
                  >
                    <option value={4}>4 / page</option>
                    <option value={8}>8 / page</option>
                    <option value={12}>12 / page</option>
                  </select>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="pb-2">ID</th>
                        <th className="pb-2">Patient</th>
                        <th className="pb-2">Doctor</th>
                        <th className="pb-2">Date</th>
                        <th className="pb-2">Time</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointmentRows.map((a) => (
                        <tr key={a.id} className="border-t border-border/60">
                          <td className="py-2">{a.id}</td>
                          <td className="py-2">{a.patientName}</td>
                          <td className="py-2">{a.doctorName}</td>
                          <td className="py-2">{a.date}</td>
                          <td className="py-2">{a.time}</td>
                          <td className="py-2">
                            <Badge
                              variant={
                                a.status === "Completed"
                                  ? "success"
                                  : a.status === "Cancelled"
                                    ? "danger"
                                    : "warning"
                              }
                            >
                              {a.status}
                            </Badge>
                          </td>
                          <td className="py-2">
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateAppointmentStatus(a.id, "Completed")}
                              >
                                Complete
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateAppointmentStatus(a.id, "Cancelled")}
                              >
                                Cancel
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Page {safeAppointmentPage} of {appointmentPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAppointmentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setAppointmentPage((p) => Math.min(appointmentPages, p + 1))
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "scheduler" && (
            <Card>
              <CardTitle>Appointment Scheduler</CardTitle>
              <CardDescription>Drag scheduled cards between dates</CardDescription>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
                {schedulerDays.map((day) => (
                  <div
                    key={day}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => {
                      if (draggingAppointmentId) {
                        moveAppointmentToDate(draggingAppointmentId, day);
                        setDraggingAppointmentId(null);
                      }
                    }}
                    className="rounded-xl border border-border/60 bg-secondary/15 p-2"
                  >
                    <p className="mb-2 text-xs font-semibold text-muted-foreground">{day}</p>
                    <div className="space-y-2">
                      {appointmentStore.value
                        .filter((appt) => appt.date === day)
                        .map((appt) => (
                          <div
                            key={appt.id}
                            draggable
                            onDragStart={() => setDraggingAppointmentId(appt.id)}
                            className="cursor-grab rounded-lg border border-border/60 bg-card p-2"
                          >
                            <p className="text-sm font-medium">{appt.patientName}</p>
                            <p className="text-xs text-muted-foreground">{appt.time}</p>
                            <Badge
                              variant={
                                appt.status === "Completed"
                                  ? "success"
                                  : appt.status === "Cancelled"
                                    ? "danger"
                                    : "warning"
                              }
                              className="mt-1"
                            >
                              {appt.status}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {effectiveModule === "beds" && (
            <Card>
              <CardTitle>Bed Management</CardTitle>
              <CardDescription>Track ward occupancy and assign available capacity</CardDescription>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2">Bed</th>
                      <th className="pb-2">Ward</th>
                      <th className="pb-2">Type</th>
                      <th className="pb-2">Patient</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bedStore.value.map((bed) => (
                      <tr key={bed.id} className="border-t border-border/60">
                        <td className="py-2">{bed.id}</td>
                        <td className="py-2">{bed.ward}</td>
                        <td className="py-2">{bed.type}</td>
                        <td className="py-2">{bed.patientName ?? "-"}</td>
                        <td className="py-2">
                          <Badge variant={bed.occupied ? "warning" : "success"}>
                            {bed.occupied ? "Occupied" : "Available"}
                          </Badge>
                        </td>
                        <td className="py-2">
                          <Button size="sm" variant="outline" onClick={() => toggleBedOccupancy(bed.id)}>
                            Toggle
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {effectiveModule === "labs" && (
            <Card>
              <CardTitle>Lab Reports</CardTitle>
              <CardDescription>Test pipeline from request to completion</CardDescription>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2">Report ID</th>
                      <th className="pb-2">Patient</th>
                      <th className="pb-2">Test</th>
                      <th className="pb-2">Requested By</th>
                      <th className="pb-2">Requested At</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labStore.value.map((report) => (
                      <tr key={report.id} className="border-t border-border/60">
                        <td className="py-2">{report.id}</td>
                        <td className="py-2">{report.patientName}</td>
                        <td className="py-2">{report.testName}</td>
                        <td className="py-2">{report.requestedBy}</td>
                        <td className="py-2">{report.requestedAt}</td>
                        <td className="py-2">
                          <Badge
                            variant={
                              report.status === "Completed"
                                ? "success"
                                : report.status === "Processing"
                                  ? "warning"
                                  : "secondary"
                            }
                          >
                            {report.status}
                          </Badge>
                        </td>
                        <td className="py-2">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateLabStatus(report.id, "Processing")}
                            >
                              Process
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateLabStatus(report.id, "Completed")}
                            >
                              Complete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {effectiveModule === "billing" && (
            <Card>
              <CardTitle>Billing System</CardTitle>
              <CardDescription>Payments, insurance and invoice status</CardDescription>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2">Bill</th>
                      <th className="pb-2">Patient</th>
                      <th className="pb-2">Amount</th>
                      <th className="pb-2">Method</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billStore.value.map((bill) => (
                      <tr key={bill.id} className="border-t border-border/60">
                        <td className="py-2">{bill.id}</td>
                        <td className="py-2">{bill.patientName}</td>
                        <td className="py-2">${bill.amount.toLocaleString()}</td>
                        <td className="py-2">{bill.method}</td>
                        <td className="py-2">
                          <Badge variant={bill.status === "Paid" ? "success" : "warning"}>
                            {bill.status}
                          </Badge>
                        </td>
                        <td className="py-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleBillPaid(bill.id)}
                          >
                            Toggle
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {effectiveModule === "records" && (
            <Card>
              <CardTitle>Medical Records</CardTitle>
              <CardDescription>Centralized diagnostic and treatment data</CardDescription>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2">Record ID</th>
                      <th className="pb-2">Patient</th>
                      <th className="pb-2">Diagnosis</th>
                      <th className="pb-2">Treatment</th>
                      <th className="pb-2">Doctor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id} className="border-t border-border/60">
                        <td className="py-2">{record.id}</td>
                        <td className="py-2">{record.patientName}</td>
                        <td className="py-2">{record.diagnosis}</td>
                        <td className="py-2">{record.treatment}</td>
                        <td className="py-2">{record.doctor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {effectiveModule === "prescriptions" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card>
                <CardTitle>Create Prescription</CardTitle>
                <CardDescription>Structured medication form</CardDescription>
                <div className="mt-4 space-y-3">
                  <Input
                    placeholder="Patient name"
                    value={rxForm.patientName}
                    onChange={(e) => setRxForm({ ...rxForm, patientName: e.target.value })}
                  />
                  <Input
                    placeholder="Medicine"
                    value={rxForm.medicine}
                    onChange={(e) => setRxForm({ ...rxForm, medicine: e.target.value })}
                  />
                  <Input
                    placeholder="Dosage"
                    value={rxForm.dosage}
                    onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
                  />
                  <Input
                    placeholder="Notes"
                    value={rxForm.notes}
                    onChange={(e) => setRxForm({ ...rxForm, notes: e.target.value })}
                  />
                  <Button className="w-full" onClick={addPrescription}>
                    <ClipboardList className="size-4" />
                    Save Prescription
                  </Button>
                </div>
              </Card>
              <Card className="xl:col-span-2">
                <CardTitle>Prescription Log</CardTitle>
                <CardDescription>Medication history for review</CardDescription>
                <div className="mt-4 space-y-3">
                  {rxStore.value.map((rx) => (
                    <div
                      key={rx.id}
                      className="rounded-xl border border-border/60 bg-secondary/20 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{rx.patientName}</p>
                        <Badge>{rx.id}</Badge>
                      </div>
                      <p className="mt-1 text-sm">
                        {rx.medicine} - {rx.dosage}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {rx.notes || "No notes"}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "analytics" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardTitle>Revenue & Visits Trend</CardTitle>
                <CardDescription>Monthly operational analytics</CardDescription>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={startMonth}
                    onChange={(e) => setStartMonth(e.target.value)}
                  >
                    {monthOptions.map((month) => (
                      <option key={month} value={month}>
                        Start: {month}
                      </option>
                    ))}
                  </select>
                  <select
                    className="h-9 rounded-lg border border-border/70 bg-background px-2 text-sm"
                    value={endMonth}
                    onChange={(e) => setEndMonth(e.target.value)}
                  >
                    {monthOptions.map((month) => (
                      <option key={month} value={month}>
                        End: {month}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" variant="outline" onClick={exportAnalyticsCsv}>
                    <Download className="size-4" />
                    Export CSV
                  </Button>
                </div>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredRevenueTrend}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="visits"
                        stroke="#0ea5e9"
                        strokeWidth={2.2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card>
                <CardTitle>Department Load</CardTitle>
                <CardDescription>Patient volume split</CardDescription>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={departmentLoad}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={82}
                      >
                        {departmentLoad.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={["#0ea5e9", "#14b8a6", "#f59e0b", "#ef4444"][index % 4]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card className="xl:col-span-3">
                <CardTitle>Visit Count</CardTitle>
                <CardDescription>Bar chart for monthly visits</CardDescription>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredRevenueTrend}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="visits" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "notifications" && (
            <Card>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Alerts from labs, OT and billing teams</CardDescription>
              <div className="mt-3">
                <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
                  Mark All Read
                </Button>
              </div>
              <div className="mt-4 space-y-3">
                {notificationStore.value.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-xl border border-border/60 p-3 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.read ? "secondary" : "warning"}>{item.time}</Badge>
                      {!item.read && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markNotificationRead(item.id)}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {effectiveModule === "admin" && (
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardTitle>Admin Panel</CardTitle>
                <CardDescription>System controls and governance overview</CardDescription>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="default">
                    <ShieldUser className="mr-1 size-3" />
                    Active Role: {currentRole}
                  </Badge>
                  <Badge variant="secondary">Accessible Modules: {visibleModules.length}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {[
                    { label: "Role Management", status: "Healthy" },
                    { label: "Data Backup", status: "Scheduled" },
                    { label: "Audit Trails", status: "Enabled" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-border/60 bg-secondary/20 p-3"
                    >
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="mt-1 text-lg font-semibold">{item.status}</p>
                    </div>
                  ))}
                </div>
              </Card>
              <Card>
                <CardTitle>Staff Access</CardTitle>
                <CardDescription>Administrative users</CardDescription>
                <div className="mt-4 space-y-2">
                  {[
                    "Chief Medical Officer",
                    "Nursing Supervisor",
                    "Operations Manager",
                    "IT Security Lead",
                  ].map((role) => (
                    <div
                      key={role}
                      className="flex items-center justify-between rounded-lg border border-border/60 p-2"
                    >
                      <p className="text-sm">{role}</p>
                      <UserRound className="size-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </Card>
            </section>
          )}

          {effectiveModule === "departments" && (
            <Card>
              <CardTitle>Department Management</CardTitle>
              <CardDescription>Heads, staffing and bed occupancy</CardDescription>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="pb-2">Department</th>
                      <th className="pb-2">Head</th>
                      <th className="pb-2">Staff</th>
                      <th className="pb-2">Occupancy</th>
                      <th className="pb-2">State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((dep) => (
                      <tr key={dep.id} className="border-t border-border/60">
                        <td className="py-2">{dep.name}</td>
                        <td className="py-2">{dep.head}</td>
                        <td className="py-2">{dep.staffCount}</td>
                        <td className="py-2">{dep.occupancy}%</td>
                        <td className="py-2">
                          <Badge variant={dep.occupancy > 85 ? "warning" : "success"}>
                            {dep.occupancy > 85 ? "High Load" : "Stable"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {effectiveModule === "alerts" && (
            <Card>
              <CardTitle>Emergency Alerts</CardTitle>
              <CardDescription>Critical incident monitoring and response status</CardDescription>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {alertStore.value.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl border border-border/60 bg-secondary/20 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{alert.code}</p>
                      <Badge
                        variant={
                          alert.level === "critical"
                            ? "danger"
                            : alert.level === "high"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {alert.level}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">Area: {alert.area}</p>
                    <Button
                      size="sm"
                      variant={alert.active ? "destructive" : "outline"}
                      className="mt-3"
                      onClick={() => toggleAlert(alert.id)}
                    >
                      {alert.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {effectiveModule === "chat" && (
            <Card>
              <CardTitle>Chat System UI</CardTitle>
              <CardDescription>Secure internal communication channel</CardDescription>
              <div className="mt-4 max-h-80 space-y-3 overflow-y-auto rounded-xl border border-border/60 p-3">
                {chatStore.value.map((message) => (
                  <div key={message.id} className="rounded-xl bg-secondary/30 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">{message.sender}</p>
                      <Badge variant="secondary">{message.role}</Badge>
                    </div>
                    <p className="mt-1 text-sm">{message.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{message.time}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <Button onClick={sendMessage}>Send</Button>
              </div>
            </Card>
          )}

          {effectiveModule === "audit" && (
            <Card>
              <CardTitle>Audit Timeline</CardTitle>
              <CardDescription>Chronological trace of operational changes</CardDescription>
              <div className="mt-4 space-y-3">
                {auditStore.value.map((event) => (
                  <div key={event.id} className="rounded-xl border border-border/60 bg-secondary/20 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{event.action}</p>
                      <Badge variant="secondary">{event.time}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {event.module} · by {event.actor}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
