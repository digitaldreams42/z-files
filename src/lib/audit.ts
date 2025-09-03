// Audit logging service
import { Timestamp, addDoc, collection } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Log an audit event
export async function logAuditEvent(
  actorId: string,
  action: string,
  target: string,
  meta: any = {}
) {
  try {
    const auditLog = {
      logId: `audit_${uuidv4()}`,
      actorId,
      action,
      target,
      meta,
      ts: Timestamp.now(),
    };

    await addDoc(collection(db, "audit_logs"), auditLog);
    return auditLog;
  } catch (error) {
    console.error("Error logging audit event:", error);
    return null;
  }
}

// Log a security event
export async function logSecurityEvent(
  actorId: string,
  action: string,
  target: string,
  severity: "low" | "medium" | "high",
  meta: any = {}
) {
  try {
    const securityLog = {
      logId: `security_${uuidv4()}`,
      actorId,
      action,
      target,
      severity,
      meta,
      ts: Timestamp.now(),
    };

    await addDoc(collection(db, "security_logs"), securityLog);
    return securityLog;
  } catch (error) {
    console.error("Error logging security event:", error);
    return null;
  }
}

// Log a failed login attempt
export async function logFailedLoginAttempt(
  email: string,
  ip: string,
  userAgent: string
) {
  try {
    const log = {
      logId: `failed_login_${uuidv4()}`,
      email,
      ip,
      userAgent,
      timestamp: Timestamp.now(),
    };

    await addDoc(collection(db, "failed_login_attempts"), log);
    return log;
  } catch (error) {
    console.error("Error logging failed login attempt:", error);
    return null;
  }
}

// Log a suspicious activity
export async function logSuspiciousActivity(
  userId: string,
  activity: string,
  details: any
) {
  try {
    const log = {
      logId: `suspicious_${uuidv4()}`,
      userId,
      activity,
      details,
      timestamp: Timestamp.now(),
    };

    await addDoc(collection(db, "suspicious_activities"), log);
    return log;
  } catch (error) {
    console.error("Error logging suspicious activity:", error);
    return null;
  }
}
