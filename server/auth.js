import crypto from "crypto";
import fs from "fs";
import path from "path";
function resolveJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  const dataDir = path.resolve(process.cwd(), "data");
  const secretPath = path.resolve(dataDir, ".jwt-secret");
  if (secretPath.startsWith(dataDir + path.sep)) {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (fs.existsSync(secretPath)) {
        const existing = fs.readFileSync(secretPath, "utf8").trim();
        if (existing.length >= 32) return existing;
      }
      const generated = crypto.randomBytes(32).toString("hex");
      fs.writeFileSync(secretPath, generated, { encoding: "utf8", mode: 384 });
      return generated;
    } catch {
    }
  }
  return crypto.randomBytes(32).toString("hex");
}
const JWT_SIGNING_SECRET = resolveJwtSecret();
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function base64UrlDecode(input) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - padded.length % 4) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}
function signJwt(user, expiresInSeconds = 60 * 60 * 12) {
  const now = Math.floor(Date.now() / 1e3);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadObj = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    societyId: user.societyId,
    flatNumber: user.flatNumber,
    iat: now,
    exp: now + expiresInSeconds
  };
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", JWT_SIGNING_SECRET).update(`${header}.${payload}`).digest()
  );
  return `${header}.${payload}.${signature}`;
}
function verifyJwt(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const expectedSig = base64UrlEncode(
      crypto.createHmac("sha256", JWT_SIGNING_SECRET).update(`${header}.${payload}`).digest()
    );
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload));
    const now = Math.floor(Date.now() / 1e3);
    if (!decoded.exp || decoded.exp < now) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  try {
    const [salt, expectedHex] = storedHash.split(":");
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required. Missing Bearer token." });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyJwt(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired session token. Please sign in again." });
    return;
  }
  req.user = payload;
  next();
}
function requireCommitteeRole(req, res, next) {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  if (req.user.role !== "ADMIN" && req.user.role !== "TREASURER") {
    res.status(403).json({ error: "Forbidden: Managing Committee (Admin/Treasurer) privileges required." });
    return;
  }
  next();
}
export {
  hashPassword,
  requireAuth,
  requireCommitteeRole,
  signJwt,
  verifyJwt,
  verifyPassword
};
