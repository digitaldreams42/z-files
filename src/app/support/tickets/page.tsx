"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { getSupportTickets } from "@/lib/admin";
import { SupportMessage, SupportTicket } from "@/lib/types";

export default function SupportManagement() {
  const { currentUser } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (currentUser) {
      fetchSupportTickets();
    }
  }, [currentUser, filter]);

  const fetchSupportTickets = async () => {
    try {
      // In a real implementation, you would fetch tickets from Firestore
      // For now, we'll use mock data
      const mockTickets: SupportTicket[] = [
        {
          ticketId: "ticket1",
          userId: "user1",
          subject: "Issue with product download",
          thread: [
            {
              id: "msg1",
              senderId: "user1",
              message: "I am unable to download the product I purchased.",
              timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
            },
          ],
        },
        {
          ticketId: "ticket2",
          userId: "user2",
          subject: "Refund request",
          thread: [
            {
              id: "msg2",
              senderId: "user2",
              message:
                "I would like to request a refund for my recent purchase.",
              timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
            },
          ],
        },
        {
          ticketId: "ticket3",
          userId: "user3",
          subject: "Account verification",
          thread: [
            {
              id: "msg3",
              senderId: "user3",
              message: "I need help verifying my account.",
              timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
            },
          ],
        },
      ];

      setTickets(mockTickets);
    } catch (error) {
      console.error("Error fetching support tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTicketStatus = (ticket: SupportTicket) => {
    // In a real implementation, you would determine status from ticket data
    // For now, we'll use a simple approach
    const lastMessage = ticket.thread[ticket.thread.length - 1];
    const hoursSinceLastMessage =
      (Date.now() - lastMessage.timestamp.getTime()) / (1000 * 60 * 60);

    if (hoursSinceLastMessage < 24) {
      return "urgent";
    } else if (hoursSinceLastMessage < 72) {
      return "pending";
    } else {
      return "resolved";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "urgent":
        return <Badge variant="destructive">Urgent</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "resolved":
        return <Badge variant="default">Resolved</Badge>;
      default:
        return <Badge variant="secondary">Open</Badge>;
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
    <ProtectedRoute requiredRole={["support-finance", "super-admin"]}>
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Support Tickets</h1>
          <div className="flex space-x-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "urgent" ? "default" : "outline"}
              onClick={() => setFilter("urgent")}
            >
              Urgent
            </Button>
            <Button
              variant={filter === "pending" ? "default" : "outline"}
              onClick={() => setFilter("pending")}
            >
              Pending
            </Button>
          </div>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Open Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket ID</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((ticket) => {
                  const status = getTicketStatus(ticket);

                  // Filter based on status if needed
                  if (filter !== "all" && filter !== status) {
                    return null;
                  }

                  const lastMessage = ticket.thread[ticket.thread.length - 1];

                  return (
                    <TableRow key={ticket.ticketId}>
                      <TableCell className="font-medium">
                        #{ticket.ticketId.substring(0, 8)}
                      </TableCell>
                      <TableCell>{ticket.subject}</TableCell>
                      <TableCell>{ticket.userId}</TableCell>
                      <TableCell>
                        {lastMessage.timestamp.toLocaleDateString()}
                        <div className="text-xs text-gray-500">
                          {lastMessage.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(status)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
