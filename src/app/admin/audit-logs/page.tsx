"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";

import { AuditLog } from "@/lib/types";

export default function AuditLogs() {
  const { currentUser } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (currentUser) {
      fetchAuditLogs();
    }
  }, [currentUser]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = logs.filter(
        (log) =>
          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.actorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.target.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredLogs(filtered);
    } else {
      setFilteredLogs(logs);
    }
  }, [searchTerm, logs]);

  const fetchAuditLogs = async () => {
    try {
      // In a real implementation, you would fetch audit logs from Firestore
      // For now, we'll use mock data
      const mockLogs: AuditLog[] = [
        {
          logId: "log1",
          actorId: "user1",
          action: "CREATE_PRODUCT",
          target: "product123",
          meta: { title: "New Product", price: 29.99 },
          ts: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
        },
        {
          logId: "log2",
          actorId: "user2",
          action: "UPDATE_PROFILE",
          target: "user2",
          meta: {
            field: "displayName",
            oldValue: "Old Name",
            newValue: "New Name",
          },
          ts: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        },
        {
          logId: "log3",
          actorId: "user3",
          action: "DELETE_PRODUCT",
          target: "product456",
          meta: { title: "Old Product" },
          ts: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
        },
        {
          logId: "log4",
          actorId: "admin1",
          action: "APPROVE_SELLER",
          target: "seller789",
          meta: { sellerName: "Tech Store" },
          ts: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        },
      ];

      setLogs(mockLogs);
      setFilteredLogs(mockLogs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRole="super-admin">
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Audit Logs</h1>
          <div className="w-64">
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.logId}>
                    <TableCell>
                      <div className="text-sm">
                        {log.ts.toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-600">
                        {log.ts.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{log.actorId}</div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{log.target}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {log.meta &&
                          Object.keys(log.meta).map((key) => (
                            <div key={key}>
                              <span className="font-medium">{key}:</span>{" "}
                              {String(log.meta[key])}
                            </div>
                          ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
