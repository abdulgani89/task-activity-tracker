import { afterAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@/server/lib/prisma";
import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { POST as createCategoryHandler } from "@/app/api/categories/route";
import {
  GET as listTasksHandler,
  POST as createTaskHandler,
} from "@/app/api/tasks/route";
import {
  DELETE as deleteTaskHandler,
  GET as getTaskDetailHandler,
  PATCH as updateTaskHandler,
} from "@/app/api/tasks/[id]/route";

const createdEmails: string[] = [];
let ipCounter = 1;

function nextTestIp() {
  ipCounter += 1;
  return `10.10.0.${ipCounter}`;
}

function buildJsonRequest(
  url: string,
  method: string,
  body?: Record<string, unknown>,
  accessToken?: string
) {
  const headers: Record<string, string> = {
    "x-forwarded-for": nextTestIp(),
  };

  if (body) {
    headers["content-type"] = "application/json";
  }
  if (accessToken) {
    headers["cookie"] = `access_token=${accessToken}`;
  }

  return new NextRequest(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function registerTestUser(prefix: string) {
  const email = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.local`;
  createdEmails.push(email);

  const req = buildJsonRequest("http://localhost:3000/api/auth/register", "POST", {
    name: `User ${prefix}`,
    email,
    password: "Password123!",
  });

  const res = await registerHandler(req);
  const json = await res.json();
  const accessToken = res.cookies.get("access_token")?.value;

  return { res, json, email, accessToken };
}

describe("Task & Activity Tracker API Integration Tests", () => {
  afterAll(async () => {
    if (createdEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdEmails } },
      });
    }
    await prisma.$disconnect();
  });

  it("1. Auth: berhasil register, menyimpan cookie HttpOnly, menolak password salah, dan berhasil login", async () => {
    const { res, json, email, accessToken } = await registerTestUser("auth");

    expect(res.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data.user.email).toBe(email);
    expect(json.data.user.passwordHash).toBeUndefined();
    expect(accessToken).toBeTruthy();
    expect(res.cookies.get("refresh_token")?.value).toBeTruthy();

    // Login dengan password salah -> 401
    const wrongLoginRes = await loginHandler(
      buildJsonRequest("http://localhost:3000/api/auth/login", "POST", {
        email,
        password: "PasswordSalah!",
      })
    );
    expect(wrongLoginRes.status).toBe(401);

    // Login dengan kredensial valid -> 200
    const validLoginRes = await loginHandler(
      buildJsonRequest("http://localhost:3000/api/auth/login", "POST", {
        email,
        password: "Password123!",
      })
    );
    const validLoginJson = await validLoginRes.json();
    expect(validLoginRes.status).toBe(200);
    expect(validLoginJson.success).toBe(true);
    expect(validLoginRes.cookies.get("access_token")?.value).toBeTruthy();
  });

  it("2. Auth Middleware: menolak akses ke endpoint /api/tasks tanpa token (401)", async () => {
    const req = buildJsonRequest("http://localhost:3000/api/tasks", "GET");
    const res = await listTasksHandler(req);
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.success).toBe(false);
  });

  it("3. Validasi Input: mengembalikan status 400 dengan pesan error per-field saat payload tidak valid", async () => {
    const { accessToken } = await registerTestUser("validation");

    const req = buildJsonRequest(
      "http://localhost:3000/api/tasks",
      "POST",
      {
        title: "Hi",
        status: "INVALID_STATUS",
        dueDate: "tanggal-salah",
      },
      accessToken
    );

    const res = await createTaskHandler(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.errors).toHaveProperty("title");
    expect(json.errors).toHaveProperty("status");
    expect(json.errors).toHaveProperty("dueDate");
  });

  it("4. CRUD Tugas & Auto Activity Log: mencatat log CREATED, STATUS_CHANGED, dan menghapus tugas", async () => {
    const { accessToken } = await registerTestUser("crud");

    // Create task -> otomatis mencatat log CREATED
    const createRes = await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        {
          title: "Implementasi Automated Test",
          description: "Menguji transaksi task_logs",
          priority: "HIGH",
          dueDate: "2026-12-30",
        },
        accessToken
      )
    );
    const createJson = await createRes.json();
    expect(createRes.status).toBe(201);
    expect(createJson.data.logs).toHaveLength(1);
    expect(createJson.data.logs[0].action).toBe("CREATED");
    expect(createJson.data.logs[0].toStatus).toBe("TODO");

    const taskId = createJson.data.id as string;

    // Update status TODO -> IN_PROGRESS -> otomatis menambah log STATUS_CHANGED
    const patchRes = await updateTaskHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskId}`,
        "PATCH",
        { status: "IN_PROGRESS" },
        accessToken
      ),
      { params: Promise.resolve({ id: taskId }) }
    );
    const patchJson = await patchRes.json();
    expect(patchRes.status).toBe(200);
    expect(patchJson.data.status).toBe("IN_PROGRESS");
    expect(patchJson.data.logs).toHaveLength(2);
    expect(patchJson.data.logs[0].action).toBe("STATUS_CHANGED");
    expect(patchJson.data.logs[0].fromStatus).toBe("TODO");
    expect(patchJson.data.logs[0].toStatus).toBe("IN_PROGRESS");

    // Delete task -> 200, lalu cek ulang -> 404
    const deleteRes = await deleteTaskHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskId}`,
        "DELETE",
        undefined,
        accessToken
      ),
      { params: Promise.resolve({ id: taskId }) }
    );
    expect(deleteRes.status).toBe(200);

    const afterDeleteRes = await getTaskDetailHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskId}`,
        "GET",
        undefined,
        accessToken
      ),
      { params: Promise.resolve({ id: taskId }) }
    );
    expect(afterDeleteRes.status).toBe(404);
  });

  it("5. Server-Side Query: filtering status/priority, search case-insensitive, dan pagination akurat", async () => {
    const { accessToken } = await registerTestUser("query");

    await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        { title: "Deploy Aplikasi ke Vercel", status: "IN_PROGRESS", priority: "HIGH" },
        accessToken
      )
    );
    await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        { title: "Deploy Docker Lokal", status: "IN_PROGRESS", priority: "HIGH" },
        accessToken
      )
    );
    await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        { title: "Catatan Lain", status: "TODO", priority: "LOW" },
        accessToken
      )
    );

    const listRes = await listTasksHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks?search=deploy&status=IN_PROGRESS&priority=HIGH&page=1&limit=1",
        "GET",
        undefined,
        accessToken
      )
    );
    const listJson = await listRes.json();

    expect(listRes.status).toBe(200);
    expect(listJson.data).toHaveLength(1);
    expect(listJson.meta.totalItems).toBe(2);
    expect(listJson.meta.totalPages).toBe(2);
    expect(listJson.meta.hasNextPage).toBe(true);
  });

  it("6. Anti-IDOR: User B ditolak (403) saat melihat, mengubah, menghapus tugas, atau memakai kategori milik User A", async () => {
    const userA = await registerTestUser("idor-a");
    const userB = await registerTestUser("idor-b");

    // User A membuat kategori & tugas
    const catRes = await createCategoryHandler(
      buildJsonRequest(
        "http://localhost:3000/api/categories",
        "POST",
        { name: "Rahasia User A" },
        userA.accessToken
      )
    );
    const catJson = await catRes.json();
    const categoryAId = catJson.data.id as string;

    const taskRes = await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        { title: "Tugas Privat User A", categoryId: categoryAId },
        userA.accessToken
      )
    );
    const taskJson = await taskRes.json();
    const taskAId = taskJson.data.id as string;

    // User B mencoba GET detail tugas User A -> 403
    const getByB = await getTaskDetailHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskAId}`,
        "GET",
        undefined,
        userB.accessToken
      ),
      { params: Promise.resolve({ id: taskAId }) }
    );
    expect(getByB.status).toBe(403);

    // User B mencoba PATCH tugas User A -> 403
    const patchByB = await updateTaskHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskAId}`,
        "PATCH",
        { status: "DONE" },
        userB.accessToken
      ),
      { params: Promise.resolve({ id: taskAId }) }
    );
    expect(patchByB.status).toBe(403);

    // User B mencoba DELETE tugas User A -> 403
    const deleteByB = await deleteTaskHandler(
      buildJsonRequest(
        `http://localhost:3000/api/tasks/${taskAId}`,
        "DELETE",
        undefined,
        userB.accessToken
      ),
      { params: Promise.resolve({ id: taskAId }) }
    );
    expect(deleteByB.status).toBe(403);

    // User B mencoba membuat tugas dengan categoryId milik User A -> 403
    const crossCategoryByB = await createTaskHandler(
      buildJsonRequest(
        "http://localhost:3000/api/tasks",
        "POST",
        { title: "Tugas Illegal", categoryId: categoryAId },
        userB.accessToken
      )
    );
    expect(crossCategoryByB.status).toBe(403);
  });
});
