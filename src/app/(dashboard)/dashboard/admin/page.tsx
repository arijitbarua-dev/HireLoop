
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Search,
  Bell,
  CircleHelp,
  CalendarDays,
  UserRound,
  Users,
  Building2,
  BriefcaseBusiness,
  Wallet,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

import { getPlatformUsers, type PlatformUser } from "@/lib/actions/users";
import { getJobs } from "@/lib/actions/jobs";
import {
  getAllPayments,
  type AdminPayment,
} from "@/lib/actions/payments";

type PaymentStatus = "Success" | "Pending" | "Failed";

const statusStyles: Record<string, string> = {
  Success: "text-emerald-400",
  Pending: "text-amber-400",
  Failed: "text-red-400",
};

const statusDots: Record<string, string> = {
  Success: "bg-emerald-400",
  Pending: "bg-amber-400",
  Failed: "bg-red-400",
};

const paymentStatus = (payment: AdminPayment): PaymentStatus => {
  const value = String(payment.payment_status || "").toLowerCase();
  if (value === "paid") return "Success";
  if (value === "failed" || value === "canceled") return "Failed";
  return "Pending";
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [jobs, setJobs] = useState<{ _id: string; companyName?: string }[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [usersRes, jobsRes, paymentsRes] = await Promise.all([
        getPlatformUsers(),
        getJobs(""),
        getAllPayments(),
      ]);

      if (cancelled) return;

      if (!usersRes.success && !jobsRes.success && !paymentsRes.success) {
        setLoadError("Could not reach the server. Please try again.");
      } else {
        setLoadError(null);
      }

      setUsers(usersRes.data ?? []);
      setJobs(
        (jobsRes.success && Array.isArray(jobsRes.data) ? jobsRes.data : []) as {
          _id: string;
          companyName?: string;
        }[]
      );
      setPayments(paymentsRes.data ?? []);
      setLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  // Derived, database-backed metrics
  const recruiters = users.filter(
    (user) => String(user.role).toLowerCase() === "recruiter"
  ).length;
  const companies = new Set(
    jobs.map((job) => job.companyName).filter(Boolean)
  ).size;
  const paidPayments = payments.filter(
    (payment) => paymentStatus(payment) === "Success"
  );
  const revenue = paidPayments.reduce(
    (sum, payment) => sum + (payment.amountTotal || 0),
    0
  );

  const stats = [
    {
      title: "Total Users",
      value: users.length.toLocaleString(),
      change: "All time",
      icon: UserRound,
      positive: true,
    },
    {
      title: "Total Recruiters",
      value: recruiters.toLocaleString(),
      change: "All time",
      icon: Users,
      positive: true,
    },
    {
      title: "Total Companies",
      value: companies.toLocaleString(),
      change: "Unique",
      icon: Building2,
      positive: false,
    },
    {
      title: "Jobs Posted",
      value: jobs.length.toLocaleString(),
      change: "All time",
      icon: BriefcaseBusiness,
      positive: true,
    },
    {
      title: "Platform Revenue",
      value: `$${revenue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      change: "Paid only",
      icon: Wallet,
      positive: true,
    },
  ];

  const transactions = payments.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#0d0d0f] p-1 text-[#e5e5e7]">
      <div className="min-h-[calc(100vh-8px)] overflow-hidden rounded-xl border border-[#242428] bg-[#0d0d0f]">

        {/* Top Navigation */}
        <header className="flex h-[50px] items-center justify-between border-b border-[#242428] px-6">
          <div className="relative w-full max-w-[258px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a1aa]" />
            <Input
              placeholder="Global search..."
              className="h-[30px] border-[#29292e] bg-[#101012] pl-8 text-[14px] text-white placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#44444a]"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-[#a1a1aa] transition hover:text-white">
              <Bell className="h-[17px] w-[17px]" />
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-red-500" />
            </button>

            <button className="text-[#a1a1aa] transition hover:text-white">
              <CircleHelp className="h-[17px] w-[17px]" />
            </button>
          </div>
        </header>

        <main className="space-y-[19px] px-[26px] pb-8 pt-[20px]">

          {/* Dashboard Heading */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-[#e5e5e7]">
                Dashboard Overview
              </h1>
              <p className="text-[14px] text-[#92929d]">
                Real-time platform performance and growth metrics.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-[27px] gap-2 border-[#303036] bg-[#19191d] px-3 text-[13px] font-normal text-[#dedee2] hover:bg-[#242429] hover:text-white"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Last 30 Days
              </Button>

              <Button
                className="h-[27px] gap-2 bg-[#f4f4f5] px-4 text-[13px] font-medium text-[#111113] hover:bg-white"
              >
                Export Report
              </Button>
            </div>
          </section>

          {loadError && (
            <p className="rounded-lg border border-[#79272c] bg-[#32191c] px-4 py-2 text-[15px] text-red-400">
              {loadError}
            </p>
          )}

          {/* Statistics Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="relative min-h-[121px] rounded-xl border border-[#252529] bg-[#141416] p-[19px] transition-colors hover:border-[#3a3a40]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#29292d]">
                      <Icon className="h-[17px] w-[17px] text-[#e5e5e7]" />
                    </div>

                    <span
                      className={`text-[13px] font-medium ${
                        stat.positive ? "text-emerald-400" : "text-[#92929d]"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>

                  <div className="mt-[11px]">
                    <p className="text-[14px] text-[#a1a1aa]">
                      {stat.title}
                    </p>

                    <h2 className="mt-0.5 text-[24px] font-semibold leading-tight tracking-tight text-[#e5e5e7]">
                      {loading ? "—" : stat.value}
                    </h2>
                  </div>

                  {stat.title === "Platform Revenue" && (
                    <Wallet className="absolute bottom-3 right-4 h-10 w-10 text-white/[0.035]" />
                  )}
                </div>
              );
            })}
          </section>

          {/* Recent Transactions */}
          <section className="overflow-hidden rounded-xl border border-[#28282d] bg-[#141416]">

            {/* Section Header */}
            <div className="flex items-center justify-between border-b border-[#242428] px-5 py-[18px]">
              <h2 className="text-[20px] font-semibold tracking-tight text-[#e5e5e7]">
                Recent Subscription Transactions
              </h2>

              <Link
                href="/dashboard/admin/payments"
                className="text-[13px] font-medium text-[#e5e5e7] transition hover:text-white"
              >
                View All Activity
              </Link>
            </div>

            {/* Transactions Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="h-[36px] border-b border-[#29292e] bg-[#19191d]">
                    <th className="w-[26%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      User/Recruiter
                    </th>
                    <th className="w-[17%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Plan Type
                    </th>
                    <th className="w-[15%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Transaction ID
                    </th>
                    <th className="w-[12%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Amount
                    </th>
                    <th className="w-[16%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Date
                    </th>
                    <th className="w-[14%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {!loading &&
                    transactions.map((transaction) => {
                      const status = paymentStatus(transaction);
                      const txnId =
                        transaction.payment_intent ||
                        transaction.sessionId ||
                        transaction._id;
                      const email = transaction.customer_email || "Unknown";

                      return (
                        <tr
                          key={transaction._id}
                          className="h-[51px] border-b border-[#242428] transition-colors last:border-0 hover:bg-[#19191d]"
                        >
                          {/* User */}
                          <td className="px-3">
                            <div className="flex items-center gap-[10px]">
                              <Avatar className="h-[26px] w-[26px]">
                                <AvatarFallback className="bg-[#333338] text-[12px] text-white">
                                  {email.slice(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>

                              <div className="min-w-0">
                                <p className="truncate text-[14px] font-medium text-[#e4e4e7]">
                                  {email}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Plan */}
                          <td className="px-3">
                            <Badge
                              variant="secondary"
                              className="whitespace-nowrap rounded-full border border-[#39393f] bg-[#29292e] px-2 py-0.5 text-[13px] font-normal text-[#d0d0d5] hover:bg-[#29292e]"
                            >
                              {transaction.planName || "Pro"}
                            </Badge>
                          </td>

                          {/* Transaction ID */}
                          <td className="px-3">
                            <span className="font-mono text-[13px] text-[#a1a1aa]">
                              {String(txnId).slice(0, 18)}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="px-3">
                            <span className="text-[13px] text-[#dedee2]">
                              {transaction.amountTotal != null
                                ? `$${transaction.amountTotal.toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}`
                                : "—"}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="px-3">
                            <span className="whitespace-nowrap text-[13px] text-[#a1a1aa]">
                              {formatDate(transaction.payment_date)}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-3">
                            <div
                              className={`flex items-center gap-2 text-[13px] font-medium ${statusStyles[status]}`}
                            >
                              <span
                                className={`h-[5px] w-[5px] rounded-full ${statusDots[status]}`}
                              />
                              {status}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {/* Loading / Empty State */}
                  {(loading || transactions.length === 0) && (
                    <tr>
                      <td
                        colSpan={6}
                        className="h-24 text-center text-[15px] text-[#85858f]"
                      >
                        {loading
                          ? "Loading transactions…"
                          : "No transactions yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}