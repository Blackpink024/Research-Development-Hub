import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateUserBody, UpdateUserBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/users", async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    let query = db.select().from(usersTable).$dynamic();
    if (role) {
      query = query.where(eq(usersTable.role, role as string));
    }
    const offset = (Number(page) - 1) * Number(limit);
    const all = await db.select().from(usersTable);
    const filtered = role ? all.filter(u => u.role === role) : all;
    const data = filtered.slice(offset, offset + Number(limit));
    res.json({ data, total: filtered.length, page: Number(page), limit: Number(limit) });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.post("/users", async (req, res) => {
  try {
    const body = CreateUserBody.parse(req.body);
    const [user] = await db.insert(usersTable).values({
      name: body.name,
      email: body.email,
      role: body.role,
      department: body.department,
      expertise: body.expertise ?? null,
      status: "Active",
    }).returning();
    res.status(201).json(user);
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, Number(req.params.id)));
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

router.put("/users/:id", async (req, res) => {
  try {
    const body = UpdateUserBody.parse(req.body);
    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.email !== undefined) updates.email = body.email;
    if (body.role !== undefined) updates.role = body.role;
    if (body.department !== undefined) updates.department = body.department;
    if (body.status !== undefined) updates.status = body.status;
    if (body.expertise !== undefined) updates.expertise = body.expertise;
    const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, Number(req.params.id))).returning();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(400).json({ message: String(e) });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await db.delete(usersTable).where(eq(usersTable.id, Number(req.params.id)));
    res.json({ message: "User deleted successfully" });
  } catch (e) {
    res.status(500).json({ message: String(e) });
  }
});

export default router;
