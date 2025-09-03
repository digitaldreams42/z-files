"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supportApi } from "@/lib/api";
import { SupportTicket } from "@/types/firestore";

export default function SupportDashboardPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch support tickets
        // In a real implementation, you would pass the actual support ID
        const ticketsResponse =
          await supportApi.getSupportTickets("support_123");
        if (ticketsResponse.success && ticketsResponse.data) {
          setTickets(ticketsResponse.data);
        } else {
          // Fallback to mock data if API fails
          setTickets([
            {
              ticketId: "1",
              userId: "user_1",
              subject: "Issue with product download",
              thread: [],
              status: "open",
              priority: "high",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            {
              ticketId: "2",
              userId: "user_2",
              subject: "Refund request for course",
              thread: [],
              status: "in-progress",
              priority: "medium",
              createdAt: new Date(Date.now() - 86400000),
              updatedAt: new Date(),
            },
            {
              ticketId: "3",
              userId: "user_3",
              subject: "Account verification issue",
              thread: [],
              status: "resolved",
              priority: "low",
              createdAt: new Date(Date.now() - 172800000),
              updatedAt: new Date(),
            },
          ]);
        }
      } catch (error) {
        console.error("Error fetching support dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleViewTicket = async (ticketId: string) => {
    try {
      // In a real implementation, this would navigate to the ticket details page
      console.log("Viewing ticket:", ticketId);
      alert(
        `Viewing ticket ${ticketId}. In a real implementation, this would open the ticket details.`
      );
    } catch (error) {
      console.error("Error viewing ticket:", error);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      // In a real implementation, this would update the ticket status to resolved
      console.log("Resolving ticket:", ticketId);
      setTickets(
        tickets.map((ticket) =>
          ticket.ticketId === ticketId
            ? { ...ticket, status: "resolved" }
            : ticket
        )
      );
      alert(`Ticket ${ticketId} marked as resolved!`);
    } catch (error) {
      console.error("Error resolving ticket:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">
          Support Dashboard
        </h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Open Tickets
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Ticket
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Priority
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {tickets
                    .filter((ticket) => ticket.status !== "resolved")
                    .map((ticket) => (
                      <tr key={ticket.ticketId}>
                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                          {ticket.subject}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              ticket.priority === "high"
                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                : ticket.priority === "medium"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                  : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            }`}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                          <Button
                            size="sm"
                            variant="outline"
                            className="mr-2"
                            onClick={() => handleViewTicket(ticket.ticketId)}
                          >
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResolveTicket(ticket.ticketId)}
                          >
                            Resolve
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Recent Resolved Tickets
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Ticket
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {tickets
                    .filter((ticket) => ticket.status === "resolved")
                    .map((ticket) => (
                      <tr key={ticket.ticketId}>
                        <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                          {ticket.subject}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewTicket(ticket.ticketId)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
