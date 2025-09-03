"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (currentUser) {
        // Redirect to dashboard if user is logged in
        router.push("/dashboard");
      } else {
        // Redirect to login if user is not logged in
        router.push("/login");
      }
    }
  }, [currentUser, loading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold">Welcome to ZFiles</h1>
      <p className="mt-4 text-lg">
        A Selar.com-style platform tailored for Zambia
      </p>
    </div>
  );
}
