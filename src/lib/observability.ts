// Observability service
import { Timestamp, collection, doc, setDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Error tracking
class ErrorTracker {
  static async logError(error: Error, context?: any) {
    try {
      const errorId = uuidv4();
      const errorRef = doc(collection(db, "error_logs"), errorId);

      await setDoc(errorRef, {
        errorId: errorId,
        message: error.message,
        stack: error.stack,
        context: context,
        timestamp: Timestamp.now(),
        severity: "error",
      });

      // Also log to console for development
      console.error("Error logged:", {
        errorId,
        message: error.message,
        context,
      });
    } catch (logError) {
      // If we can't log the error, at least console.log it
      console.error("Failed to log error to database:", logError);
      console.error("Original error:", error);
    }
  }

  static async logWarning(message: string, context?: any) {
    try {
      const warningId = uuidv4();
      const warningRef = doc(collection(db, "error_logs"), warningId);

      await setDoc(warningRef, {
        warningId: warningId,
        message: message,
        context: context,
        timestamp: Timestamp.now(),
        severity: "warning",
      });

      // Also log to console for development
      console.warn("Warning logged:", { warningId, message, context });
    } catch (logError) {
      // If we can't log the warning, at least console.log it
      console.error("Failed to log warning to database:", logError);
      console.warn("Original warning:", message);
    }
  }
}

// Structured logging
class Logger {
  static async logInfo(message: string, data?: any) {
    try {
      const logId = uuidv4();
      const logRef = doc(collection(db, "logs"), logId);

      await setDoc(logRef, {
        logId: logId,
        message: message,
        data: data,
        timestamp: Timestamp.now(),
        level: "info",
      });

      // Also log to console for development
      console.log("Info logged:", { logId, message, data });
    } catch (logError) {
      // If we can't log the info, at least console.log it
      console.error("Failed to log info to database:", logError);
      console.log("Original info:", message, data);
    }
  }

  static async logDebug(message: string, data?: any) {
    try {
      const logId = uuidv4();
      const logRef = doc(collection(db, "logs"), logId);

      await setDoc(logRef, {
        logId: logId,
        message: message,
        data: data,
        timestamp: Timestamp.now(),
        level: "debug",
      });

      // Also log to console for development (only in development)
      if (process.env.NODE_ENV === "development") {
        console.debug("Debug logged:", { logId, message, data });
      }
    } catch (logError) {
      // If we can't log the debug, at least console.log it (only in development)
      if (process.env.NODE_ENV === "development") {
        console.error("Failed to log debug to database:", logError);
        console.debug("Original debug:", message, data);
      }
    }
  }
}

// Request tracking
class RequestTracker {
  static async logRequest(
    requestId: string,
    endpoint: string,
    method: string,
    userId?: string,
    additionalData?: any
  ) {
    try {
      const requestRef = doc(collection(db, "request_logs"), requestId);

      await setDoc(requestRef, {
        requestId: requestId,
        endpoint: endpoint,
        method: method,
        userId: userId,
        additionalData: additionalData,
        timestamp: Timestamp.now(),
        status: "started",
      });
    } catch (logError) {
      console.error("Failed to log request start:", logError);
    }
  }

  static async logRequestCompletion(
    requestId: string,
    statusCode: number,
    responseTime: number,
    error?: any
  ) {
    try {
      const requestRef = doc(collection(db, "request_logs"), requestId);

      await setDoc(
        requestRef,
        {
          statusCode: statusCode,
          responseTime: responseTime,
          completedAt: Timestamp.now(),
          status: error ? "failed" : "completed",
          error: error ? error.message : null,
        },
        { merge: true }
      );
    } catch (logError) {
      console.error("Failed to log request completion:", logError);
    }
  }
}

// Performance monitoring
class PerformanceMonitor {
  static async logPerformanceMetric(
    metricName: string,
    value: number,
    tags?: any
  ) {
    try {
      const metricId = uuidv4();
      const metricRef = doc(collection(db, "performance_metrics"), metricId);

      await setDoc(metricRef, {
        metricId: metricId,
        metricName: metricName,
        value: value,
        tags: tags,
        timestamp: Timestamp.now(),
      });
    } catch (logError) {
      console.error("Failed to log performance metric:", logError);
    }
  }

  static async logApiCallDuration(
    endpoint: string,
    duration: number,
    success: boolean
  ) {
    try {
      const metricId = uuidv4();
      const metricRef = doc(collection(db, "performance_metrics"), metricId);

      await setDoc(metricRef, {
        metricId: metricId,
        metricName: "api_call_duration",
        endpoint: endpoint,
        duration: duration,
        success: success,
        timestamp: Timestamp.now(),
      });
    } catch (logError) {
      console.error("Failed to log API call duration:", logError);
    }
  }
}

// Audit logging
class AuditLogger {
  static async logAction(
    userId: string,
    action: string,
    target: string,
    details?: any
  ) {
    try {
      const auditId = uuidv4();
      const auditRef = doc(collection(db, "audit_logs"), auditId);

      await setDoc(auditRef, {
        auditId: auditId,
        userId: userId,
        action: action,
        target: target,
        details: details,
        timestamp: Timestamp.now(),
      });
    } catch (logError) {
      console.error("Failed to log audit action:", logError);
      // Audit logs are important, so we should also log to console
      console.log("Audit log failed:", { userId, action, target, details });
    }
  }
}

// Generate request ID
function generateRequestId(): string {
  return uuidv4();
}

// Export all observability functions
export {
  ErrorTracker,
  Logger,
  RequestTracker,
  PerformanceMonitor,
  AuditLogger,
  generateRequestId,
};

// Example usage:
// const requestId = generateRequestId();
// await RequestTracker.logRequest(requestId, '/api/users', 'GET', userId);
// try {
//   // Your code here
//   await RequestTracker.logRequestCompletion(requestId, 200, Date.now() - startTime);
// } catch (error) {
//   await RequestTracker.logRequestCompletion(requestId, 500, Date.now() - startTime, error);
//   await ErrorTracker.logError(error, { requestId, endpoint: '/api/users' });
// }
