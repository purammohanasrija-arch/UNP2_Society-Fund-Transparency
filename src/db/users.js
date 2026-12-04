import { eq } from "drizzle-orm";
import { db } from "./index.js";
import { users } from "./schema.js";
async function getOrCreateUser(uid, email, name) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const displayName = name && name.trim() || cleanEmail.split("@")[0] || "Society Member";
    const byEmail = await db.select().from(users).where(eq(users.email, cleanEmail));
    if (byEmail.length > 0) {
      const existing = byEmail[0];
      if (!existing.name && displayName) {
        const updated = await db.update(users).set({ name: displayName }).where(eq(users.id, existing.id)).returning();
        return updated[0];
      }
      return existing;
    }
    const result = await db.insert(users).values({
      uid,
      email: cleanEmail,
      name: displayName,
      role: "RESIDENT",
      societyId: "soc-emerald-greens"
    }).onConflictDoUpdate({
      target: users.uid,
      set: {
        email: cleanEmail,
        name: displayName
      }
    }).returning();
    return result[0];
  } catch (error) {
    console.error("Failed to sync user in PostgreSQL:", error);
    throw new Error("Unable to synchronize user profile.", { cause: error });
  }
}
export {
  getOrCreateUser
};
