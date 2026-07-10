/**
 * MediCore EMR — Prisma seed.
 * Run: bunx prisma db seed
 * Requires: bcryptjs installed and configured in package.json:
 *   "prisma": { "seed": "tsx prisma/seed.ts" }
 */
import { PrismaClient, Role, AppointmentStatus, InvoiceStatus, LabStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.labResult.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicalHistory.deleteMany();
  await prisma.medicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.awsS3File.deleteMany();
  await prisma.ec2InstanceLog.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p: string) => bcrypt.hashSync(p, 10);

  const users = await prisma.user.createManyAndReturn({
    data: [
      { name: "Dr. Alice Chen",   email: "admin@medicore.io",      role: Role.ADMIN,        passwordHash: hash("admin123") },
      { name: "Dr. Marcus Wei",   email: "doctor@medicore.io",     role: Role.DOCTOR,       passwordHash: hash("doctor123") },
      { name: "Nina Patel",       email: "nurse@medicore.io",      role: Role.NURSE,        passwordHash: hash("nurse123") },
      { name: "Tom Rivera",       email: "reception@medicore.io",  role: Role.RECEPTIONIST, passwordHash: hash("reception123") },
    ],
  });
  const adminUser = users[0];

  const departments = ["Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Radiology", "Oncology", "Emergency", "Internal Medicine"];
  const doctorNames = [
    ["Sarah", "Kim"], ["James", "Park"], ["Emma", "Silva"], ["Liam", "Nguyen"],
    ["Olivia", "Cohen"], ["Noah", "Ali"], ["Ava", "Novak"], ["Ethan", "Yamada"],
    ["Mia", "Reyes"], ["Lucas", "Okafor"],
  ];
  const doctors = await prisma.doctor.createManyAndReturn({
    data: doctorNames.map(([f, l], i) => ({
      name: `Dr. ${f} ${l}`, email: `doctor${i + 1}@medicore.io`,
      department: departments[i % departments.length],
      specialty: departments[i % departments.length],
      phone: `+1-555-01${(10 + i).toString().padStart(2, "0")}`,
      schedule: "Mon–Fri 09:00–17:00",
    })),
  });

  const patientNames = ["John Doe","Jane Smith","Ahmed Hassan","Yuki Tanaka","Sofia Rossi","David Cohen","Priya Shah","Chen Wei","Fatima Al-Zahra","Carlos Vega","Anna Kowalski","Ravi Kumar","Emily Watson","Michael Brown","Isabella Garcia","Kenji Sato","Lea Dubois","Omar Youssef","Grace Kim","Peter Novak"];
  const bloodTypes = ["A+","B+","O+","AB+","A-","O-"];
  const patients = await prisma.patient.createManyAndReturn({
    data: patientNames.map((n, i) => ({
      name: n, email: `patient${i + 1}@example.com`,
      phone: `+1-555-02${(10 + i).toString().padStart(2, "0")}`,
      dob: new Date(1960 + (i % 40), i % 12, (i % 27) + 1),
      gender: i % 2 === 0 ? "M" : "F",
      bloodType: bloodTypes[i % bloodTypes.length],
      address: `${100 + i} Health St, City`,
    })),
  });

  const meds = [
    ["Paracetamol", "Analgesic"], ["Ibuprofen", "NSAID"], ["Amoxicillin", "Antibiotic"],
    ["Metformin", "Antidiabetic"], ["Lisinopril", "Antihypertensive"], ["Atorvastatin", "Statin"],
    ["Omeprazole", "PPI"], ["Salbutamol", "Bronchodilator"],
  ];
  const medicines = await prisma.medicine.createManyAndReturn({
    data: meds.map(([name, category], i) => ({
      name, category, stock: 100 + i * 25, price: 5 + i * 3, unit: "tablet",
    })),
  });

  // 100 appointments
  const apptStatuses = [AppointmentStatus.SCHEDULED, AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.IN_PROGRESS];
  for (let i = 0; i < 100; i++) {
    await prisma.appointment.create({
      data: {
        patientId: patients[i % patients.length].id,
        doctorId:  doctors[i % doctors.length].id,
        date: new Date(Date.now() + (i - 30) * 3600 * 1000 * 6),
        reason: ["Consultation","Follow-up","Checkup","Lab review","Vaccination"][i % 5],
        status: apptStatuses[i % apptStatuses.length],
      },
    });
  }

  // 50 medical records + prescriptions + labs
  const diagnoses = ["Common cold","Migraine","Hypertension","Gastritis","Anemia"];
  for (let i = 0; i < 50; i++) {
    const rec = await prisma.medicalRecord.create({
      data: {
        patientId: patients[i % patients.length].id,
        doctorId: doctors[i % doctors.length].id,
        userId: adminUser.id,
        visitDate: new Date(Date.now() - i * 86400000 * 2),
        symptoms: ["Fever, cough","Headache","Chest pain","Abdominal pain","Fatigue"][i % 5],
        diagnosis: diagnoses[i % 5],
        soapS: "Patient reports symptoms as noted.",
        soapO: "Vitals stable. BP 120/80, HR 72, T 37.0°C.",
        soapA: "Working diagnosis pending labs.",
        soapP: "Prescribe medication; follow-up in 7 days.",
        treatment: "Rest, hydration, prescribed medication.",
        notes: "Patient counseled on lifestyle modifications.",
      },
    });
    if (i < 30) {
      await prisma.prescription.create({
        data: {
          recordId: rec.id, medicineId: medicines[i % medicines.length].id,
          medicine: medicines[i % medicines.length].name,
          dosage: "500 mg", frequency: "2x daily", duration: "7 days",
        },
      });
    }
    if (i < 25) {
      await prisma.labResult.create({
        data: {
          recordId: rec.id, patientId: rec.patientId,
          testName: ["CBC","Blood Sugar","Lipid Panel","Urinalysis","Thyroid Panel"][i % 5],
          result: ["Normal","Elevated","Low","Normal","Borderline"][i % 5],
          status: i % 3 === 0 ? LabStatus.PENDING : LabStatus.COMPLETED,
        },
      });
    }
  }

  // 15 invoices
  for (let i = 0; i < 15; i++) {
    await prisma.invoice.create({
      data: {
        patientId: patients[i].id, amount: 150 + i * 42,
        status: [InvoiceStatus.PAID, InvoiceStatus.PENDING, InvoiceStatus.OVERDUE][i % 3],
        items: [{ description: "Consultation", amount: 100 }, { description: "Lab tests", amount: 50 + i * 42 }],
      },
    });
  }

  // AWS S3 file records (metadata only)
  const files = ["scan-01.pdf","xray-chest.png","mri-brain.jpg","lab-report.pdf","prescription.pdf","ekg.png","ultrasound.jpg","ct-scan.pdf","blood-work.xlsx","notes.docx","referral.pdf","insurance.pdf"];
  for (let i = 0; i < files.length; i++) {
    await prisma.awsS3File.create({
      data: {
        s3Key: `records/${files[i]}`, fileName: files[i],
        fileType: files[i].split(".").pop() ?? "bin",
        size: BigInt(100_000 + i * 250_000),
        uploadedBy: users[i % users.length].id,
      },
    });
  }

  console.log("Seed complete:", { users: users.length, patients: patients.length, doctors: doctors.length });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
