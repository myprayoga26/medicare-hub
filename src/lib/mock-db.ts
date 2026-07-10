/**
 * MediCore EMR — in-memory mock database.
 * Simulates Prisma+MySQL for university demo. Data seeded on first load,
 * persisted to localStorage so CRUD survives page refreshes.
 * Replace with real Prisma client + server functions for production.
 */
export type Role = "ADMIN" | "DOCTOR" | "NURSE" | "RECEPTIONIST";
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  passwordHash: string; // demo only — mock bcrypt
};
export type Patient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: "M" | "F";
  bloodType: string;
  address: string;
  photo?: string;
  createdAt: string;
};
export type Doctor = {
  id: string;
  name: string;
  email: string;
  department: string;
  specialty: string;
  phone: string;
  schedule: string;
};
export type Appointment = {
  id: string;
  patientId: string;
  doctorId: string;
  date: string; // ISO
  reason: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "IN_PROGRESS";
};
export type MedicalRecord = {
  id: string;
  patientId: string;
  doctorId: string;
  visitDate: string;
  symptoms: string;
  diagnosis: string;
  soap: { s: string; o: string; a: string; p: string };
  treatment: string;
  notes: string;
};
export type Prescription = {
  id: string;
  recordId: string;
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
};
export type LabResult = {
  id: string;
  recordId: string;
  patientId: string;
  testName: string;
  result: string;
  status: "PENDING" | "COMPLETED";
  fileUrl?: string;
  createdAt: string;
};
export type Medicine = {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  unit: string;
};
export type Invoice = {
  id: string;
  patientId: string;
  amount: number;
  status: "PAID" | "PENDING" | "OVERDUE";
  issuedAt: string;
  items: { description: string; amount: number }[];
};
export type S3File = {
  id: string;
  key: string;
  size: number; // bytes
  type: string;
  uploadedAt: string;
  uploadedBy: string;
};
export type EC2Instance = {
  id: string;
  name: string;
  instanceId: string;
  type: string;
  region: string;
  status: "running" | "stopped" | "pending" | "terminated";
  publicIp: string;
  privateIp: string;
  launchTime: string;
};
export type AuditLog = {
  id: string;
  userId: string;
  action: string;
  entity: string;
  timestamp: string;
};

export type DB = {
  users: User[];
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  records: MedicalRecord[];
  prescriptions: Prescription[];
  labs: LabResult[];
  medicines: Medicine[];
  invoices: Invoice[];
  s3Files: S3File[];
  ec2: EC2Instance[];
  audits: AuditLog[];
};

const KEY = "medicore.db.v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const iso = (d = new Date()) => d.toISOString();

function seed(): DB {
  const users: User[] = [
    { id: uid(), name: "Dr. Alice Chen", email: "admin@medicore.io", role: "ADMIN", passwordHash: "admin123" },
    { id: uid(), name: "Dr. Marcus Wei", email: "doctor@medicore.io", role: "DOCTOR", passwordHash: "doctor123" },
    { id: uid(), name: "Nina Patel", email: "nurse@medicore.io", role: "NURSE", passwordHash: "nurse123" },
    { id: uid(), name: "Tom Rivera", email: "reception@medicore.io", role: "RECEPTIONIST", passwordHash: "reception123" },
  ];
  const depts = ["Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Radiology", "Oncology", "Emergency", "Internal Medicine"];
  const doctors: Doctor[] = Array.from({ length: 10 }, (_, i) => ({
    id: uid(),
    name: `Dr. ${["Sarah", "James", "Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Mia", "Lucas"][i]} ${["Kim", "Park", "Silva", "Nguyen", "Cohen", "Ali", "Novak", "Yamada", "Reyes", "Okafor"][i]}`,
    email: `doctor${i + 1}@medicore.io`,
    department: depts[i % depts.length],
    specialty: depts[i % depts.length],
    phone: `+1-555-01${(10 + i).toString().padStart(2, "0")}`,
    schedule: "Mon–Fri 09:00–17:00",
  }));
  const patients: Patient[] = Array.from({ length: 20 }, (_, i) => ({
    id: uid(),
    name: ["John Doe", "Jane Smith", "Ahmed Hassan", "Yuki Tanaka", "Sofia Rossi", "David Cohen", "Priya Shah", "Chen Wei", "Fatima Al-Zahra", "Carlos Vega", "Anna Kowalski", "Ravi Kumar", "Emily Watson", "Michael Brown", "Isabella Garcia", "Kenji Sato", "Lea Dubois", "Omar Youssef", "Grace Kim", "Peter Novak"][i],
    email: `patient${i + 1}@example.com`,
    phone: `+1-555-02${(10 + i).toString().padStart(2, "0")}`,
    dob: `19${60 + (i % 40)}-0${(i % 9) + 1}-1${i % 9}`,
    gender: i % 2 === 0 ? "M" : "F",
    bloodType: ["A+", "B+", "O+", "AB+", "A-", "O-"][i % 6],
    address: `${100 + i} Health St, City`,
    createdAt: iso(new Date(Date.now() - i * 86400000)),
  }));
  const appointments: Appointment[] = Array.from({ length: 100 }, (_, i) => ({
    id: uid(),
    patientId: patients[i % patients.length].id,
    doctorId: doctors[i % doctors.length].id,
    date: iso(new Date(Date.now() + (i - 30) * 3600 * 1000 * 6)),
    reason: ["Consultation", "Follow-up", "Checkup", "Lab review", "Vaccination"][i % 5],
    status: (["SCHEDULED", "COMPLETED", "CANCELLED", "IN_PROGRESS"] as const)[i % 4],
  }));
  const records: MedicalRecord[] = Array.from({ length: 50 }, (_, i) => {
    const p = patients[i % patients.length];
    const d = doctors[i % doctors.length];
    return {
      id: uid(),
      patientId: p.id,
      doctorId: d.id,
      visitDate: iso(new Date(Date.now() - i * 86400000 * 2)),
      symptoms: ["Fever, cough", "Headache", "Chest pain", "Abdominal pain", "Fatigue"][i % 5],
      diagnosis: ["Common cold", "Migraine", "Hypertension", "Gastritis", "Anemia"][i % 5],
      soap: {
        s: "Patient reports symptoms as noted.",
        o: "Vitals stable. BP 120/80, HR 72, T 37.0°C.",
        a: "Working diagnosis pending labs.",
        p: "Prescribe medication; follow-up in 7 days.",
      },
      treatment: "Rest, hydration, prescribed medication.",
      notes: "Patient counseled on lifestyle modifications.",
    };
  });
  const meds = ["Paracetamol", "Ibuprofen", "Amoxicillin", "Metformin", "Lisinopril", "Atorvastatin", "Omeprazole", "Salbutamol"];
  const medicines: Medicine[] = meds.map((n, i) => ({
    id: uid(),
    name: n,
    category: ["Analgesic", "NSAID", "Antibiotic", "Antidiabetic", "Antihypertensive", "Statin", "PPI", "Bronchodilator"][i],
    stock: 100 + i * 25,
    price: 5 + i * 3,
    unit: "tablet",
  }));
  const prescriptions: Prescription[] = records.slice(0, 30).map((r, i) => ({
    id: uid(),
    recordId: r.id,
    medicine: meds[i % meds.length],
    dosage: "500 mg",
    frequency: "2x daily",
    duration: "7 days",
  }));
  const labs: LabResult[] = records.slice(0, 25).map((r, i) => ({
    id: uid(),
    recordId: r.id,
    patientId: r.patientId,
    testName: ["CBC", "Blood Sugar", "Lipid Panel", "Urinalysis", "Thyroid Panel"][i % 5],
    result: ["Normal", "Elevated", "Low", "Normal", "Borderline"][i % 5],
    status: i % 3 === 0 ? "PENDING" : "COMPLETED",
    createdAt: iso(new Date(Date.now() - i * 86400000)),
  }));
  const invoices: Invoice[] = patients.slice(0, 15).map((p, i) => ({
    id: uid(),
    patientId: p.id,
    amount: 150 + i * 42,
    status: (["PAID", "PENDING", "OVERDUE"] as const)[i % 3],
    issuedAt: iso(new Date(Date.now() - i * 86400000)),
    items: [
      { description: "Consultation", amount: 100 },
      { description: "Lab tests", amount: 50 + i * 42 },
    ],
  }));
  const s3Files: S3File[] = Array.from({ length: 12 }, (_, i) => ({
    id: uid(),
    key: `records/${["scan-01.pdf", "xray-chest.png", "mri-brain.jpg", "lab-report.pdf", "prescription.pdf", "ekg.png", "ultrasound.jpg", "ct-scan.pdf", "blood-work.xlsx", "notes.docx", "referral.pdf", "insurance.pdf"][i]}`,
    size: 100_000 + i * 250_000,
    type: ["pdf", "png", "jpg", "pdf", "pdf", "png", "jpg", "pdf", "xlsx", "docx", "pdf", "pdf"][i],
    uploadedAt: iso(new Date(Date.now() - i * 3600_000 * 12)),
    uploadedBy: users[i % users.length].name,
  }));
  const ec2: EC2Instance[] = [
    { id: uid(), name: "emr-web-prod", instanceId: "i-0a1b2c3d4e5f60001", type: "t3.medium", region: "us-east-1", status: "running", publicIp: "54.210.11.42", privateIp: "10.0.1.12", launchTime: iso(new Date(Date.now() - 30 * 86400000)) },
    { id: uid(), name: "emr-api-prod", instanceId: "i-0a1b2c3d4e5f60002", type: "t3.large", region: "us-east-1", status: "running", publicIp: "54.210.11.43", privateIp: "10.0.1.13", launchTime: iso(new Date(Date.now() - 30 * 86400000)) },
    { id: uid(), name: "emr-db-replica", instanceId: "i-0a1b2c3d4e5f60003", type: "r5.large", region: "us-east-1", status: "running", publicIp: "-", privateIp: "10.0.2.20", launchTime: iso(new Date(Date.now() - 60 * 86400000)) },
    { id: uid(), name: "emr-staging", instanceId: "i-0a1b2c3d4e5f60004", type: "t3.small", region: "us-west-2", status: "stopped", publicIp: "-", privateIp: "10.1.1.5", launchTime: iso(new Date(Date.now() - 10 * 86400000)) },
    { id: uid(), name: "emr-worker-1", instanceId: "i-0a1b2c3d4e5f60005", type: "t3.medium", region: "us-east-1", status: "running", publicIp: "54.210.11.44", privateIp: "10.0.1.14", launchTime: iso(new Date(Date.now() - 20 * 86400000)) },
  ];
  return { users, patients, doctors, appointments, records, prescriptions, labs, medicines, invoices, s3Files, ec2, audits: [] };
}

function load(): DB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as DB;
  } catch {
    return seed();
  }
}

let cache: DB | null = null;
function state(): DB {
  if (!cache) cache = load();
  return cache;
}
function save() {
  if (typeof window !== "undefined" && cache) {
    localStorage.setItem(KEY, JSON.stringify(cache));
  }
  listeners.forEach((l) => l());
}
const listeners = new Set<() => void>();
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function db() {
  return state();
}
export function mutate(fn: (d: DB) => void) {
  fn(state());
  save();
}
export function resetDb() {
  cache = seed();
  save();
}
export { uid, iso };
