import { PrismaClient, TaskPriority, TaskStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@redesma.test";
  const passwordHash = await bcrypt.hash("password123", 10);

  // Upsert akun demo agar aman dijalankan berulang kali
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Demo Candidate",
      email,
      passwordHash,
    },
  });

  // Bersihkan data lama milik akun demo agar hasil seed konsisten
  await prisma.task.deleteMany({ where: { userId: user.id } });
  await prisma.category.deleteMany({ where: { userId: user.id } });

  const [catKuliah, catProyek, catOrganisasi] = await Promise.all([
    prisma.category.create({ data: { name: "Kuliah", userId: user.id } }),
    prisma.category.create({ data: { name: "Proyek", userId: user.id } }),
    prisma.category.create({ data: { name: "Organisasi", userId: user.id } }),
  ]);

  const sampleTasks = [
    { title: "Setup Database PostgreSQL & Prisma", status: TaskStatus.DONE, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-22"), categoryId: catProyek.id },
    { title: "Implementasi JWT HTTP-Only Cookie", status: TaskStatus.DONE, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-23"), categoryId: catProyek.id },
    { title: "Refactor API Validasi Zod", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-24"), categoryId: catProyek.id },
    { title: "Implementasi Filter & Pagination Server-Side", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-25"), categoryId: catProyek.id },
    { title: "Revisi Bab 1 Proposal Skripsi", status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-28"), categoryId: catKuliah.id },
    { title: "Rapat Evaluasi Divisi Ekraf", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: new Date("2026-12-26"), categoryId: catOrganisasi.id },
    { title: "Desain Dashboard Responsif Tailwind", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: new Date("2026-12-27"), categoryId: catProyek.id },
    { title: "Integrasi Debounced Search di Frontend", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: new Date("2026-12-28"), categoryId: catProyek.id },
    { title: "Tulis Automated Test Anti-IDOR", status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-29"), categoryId: catProyek.id },
    { title: "Buat Dockerfile dan Docker Compose", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: new Date("2026-12-29"), categoryId: catProyek.id },
    { title: "Siapkan Catatan API Swagger/Postman", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueDate: new Date("2026-12-30"), categoryId: catProyek.id },
    { title: "Rekam Video Presentasi Teknis", status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueDate: new Date("2026-12-30"), categoryId: catProyek.id },
    { title: "Kumpulkan Tugas Praktikum Jaringan", status: TaskStatus.DONE, priority: TaskPriority.LOW, dueDate: new Date("2026-12-20"), categoryId: catKuliah.id },
    { title: "Rapikan Catatan Inventaris Bulanan", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueDate: null, categoryId: catOrganisasi.id },
    { title: "Belanja Keperluan Kos", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueDate: null, categoryId: null },
  ];

  for (const item of sampleTasks) {
    await prisma.task.create({
      data: {
        ...item,
        description: `Deskripsi singkat untuk ${item.title}`,
        userId: user.id,
        logs: {
          create: {
            userId: user.id,
            action: "CREATED",
            fromStatus: null,
            toStatus: item.status,
          },
        },
      },
    });
  }

  console.log(`Seed berhasil! Akun: ${email} / password123 (${sampleTasks.length} tugas dibuat).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
