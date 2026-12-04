import { adminAuth } from "../lib/firebase-admin.js";
import { getOrCreateUser } from "../db/users.js";
import { verifyJwt } from "../../server/auth.js";
const requireUnifiedAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required. Missing Bearer token." });
    return;
  }
  const token = authHeader.slice(7).trim();
  const jwtPayload = verifyJwt(token);
  if (jwtPayload) {
    req.user = jwtPayload;
    next();
    return;
  }
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || `${decodedToken.uid}@society-member.local`,
      decodedToken.name
    );
    const now = Math.floor(Date.now() / 1e3);
    req.user = {
      sub: dbUser.uid,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      societyId: dbUser.societyId,
      flatNumber: dbUser.flatNumber ?? void 0,
      iat: now,
      exp: now + 3600
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session token. Please sign in again." });
  }
};
export {
  requireUnifiedAuth
};
