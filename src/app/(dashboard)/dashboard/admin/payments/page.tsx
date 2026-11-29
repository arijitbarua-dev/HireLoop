
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  Bell,
  CircleHelp,
  ChevronDown,
  CalendarDays,
  CreditCard,
  UserRound,
  Building2,
  Search,
  SlidersHorizontal,
  Download,
  X,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";

import {
  getAllPayments,
  type AdminPayment,
} from "@/lib/actions/payments";

// ============================================
// TYPES
// ============================================

type PaymentStatus = "Success" | "Pending" | "Failed";

type Transaction = {
  id: string;
  email: string;
  initials: string;
  avatarClass: string;
  plan: string;
  amount: number;
  date: string;
  timestamp: number;
  currentMonth: boolean;
  planActive: boolean;
  relativeDate: string;
  status: PaymentStatus;
};

// ============================================
// MAPPING (database documents -> table rows)
// ============================================

const AVATAR_CLASSES = [
  "bg-[#c7b7a7] text-[#382d27]",
  "bg-[#8c9b79] text-[#18251b]",
  "bg-[#8b7065] text-[#271b18]",
  "bg-[#8d9bdf] text-[#1e2855]",
];

const paymentStatus = (payment: AdminPayment): PaymentStatus => {
  const value = String(payment.payment_status || "").toLowerCase();
  if (value === "paid") return "Success";
  if (value === "failed" || value === "canceled") return "Failed";
  return "Pending";
};

const relativeTime = (value: string) => {
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "—";

  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;

  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
};

const toTransaction = (
  payment: AdminPayment,
  index: number
): Transaction => {
  const email = payment.customer_email || "unknown@hireloop.app";
  const localPart = email.split("@")[0] || email;
  const initials = localPart
    .replace(/[^a-zA-Z0-9]/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

  const timestamp = new Date(payment.payment_date);
  const expiresAt = payment.expiresAt
    ? new Date(payment.expiresAt).getTime()
    : null;
  const now = new Date();
  const validTimestamp = !Number.isNaN(timestamp.getTime());

  return {
    id: String(
      payment.payment_intent || payment.sessionId || payment._id
    ),
    email,
    initials,
    avatarClass: AVATAR_CLASSES[index % AVATAR_CLASSES.length],
    plan: payment.planName || "Pro",
    amount: payment.amountTotal || 0,
    date: validTimestamp
      ? timestamp.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "—",
    timestamp: validTimestamp ? timestamp.getTime() : 0,
    // Computed while data is fetched (not during render)
    currentMonth:
      validTimestamp &&
      timestamp.getMonth() === now.getMonth() &&
      timestamp.getFullYear() === now.getFullYear(),
    planActive:
      expiresAt !== null && !Number.isNaN(expiresAt) && expiresAt > now.getTime(),
    relativeDate: relativeTime(payment.payment_date),
    status: paymentStatus(payment),
  };
};

// ============================================
// CURRENCY FORMATTER
// ============================================

const currency = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  });

// ============================================
// MAIN COMPONENT
// ============================================

export default function PaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [filterOpen, setFilterOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");

  const [planFilter, setPlanFilter] = useState("all");

  // Load all payments from the database
  const applyPayments = useCallback(
    (result: Awaited<ReturnType<typeof getAllPayments>>) => {
      if (!result.success) {
        setLoadError(result.error || "Failed to load payments.");
        setLoading(false);
        return;
      }

      setLoadError(null);
      setTransactions((result.data ?? []).map(toTransaction));
      setLoading(false);
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    getAllPayments().then((result) => {
      if (!cancelled) applyPayments(result);
    });

    return () => {
      cancelled = true;
    };
  }, [applyPayments]);

  // Plan options come from the data itself
  const planOptions = useMemo(() => {
    const seen = new Map<string, string>();

    transactions.forEach((transaction) => {
      const value = transaction.plan.toLowerCase();
      if (!seen.has(value)) seen.set(value, transaction.plan);
    });

    return Array.from(seen.entries());
  }, [transactions]);

  // ============================================
  // FILTER TRANSACTIONS
  // ============================================

  const filteredTransactions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !term ||
        [
          transaction.email,
          transaction.plan,
          transaction.id,
          transaction.status,
        ].some((value) =>
          value.toLowerCase().includes(term)
        );

      const matchesStatus =
        statusFilter === "all" ||
        transaction.status.toLowerCase() === statusFilter;

      const matchesPlan =
        planFilter === "all" ||
        transaction.plan.toLowerCase() === planFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPlan
      );
    });
  }, [
    transactions,
    search,
    statusFilter,
    planFilter,
  ]);

  // ============================================
  // DATABASE-BACKED METRICS
  // ============================================

  const metrics = useMemo(() => {
    const paid = transactions.filter(
      (transaction) => transaction.status === "Success"
    );

    const totalRevenue = paid.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    const monthRevenue = paid
      .filter((transaction) => transaction.currentMonth)
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    return {
      totalRevenue,
      monthRevenue,
      paidCount: paid.length,
      totalCount: transactions.length,
    };
  }, [transactions]);

  // Active subscribers: customers whose plan has not expired yet
  const activeSubscribers = useMemo(() => {
    const unique = new Set<string>();

    transactions.forEach((transaction) => {
      if (transaction.planActive) {
        unique.add(transaction.email);
      }
    });

    return unique.size;
  }, [transactions]);

  // ============================================
  // EXPORT CSV
  // ============================================

  function exportCSV() {
    const headers = [
      "User Email",
      "Plan",
      "Amount",
      "Date",
      "Transaction ID",
      "Status",
    ];

    const rows = filteredTransactions.map(
      (transaction) => [
        transaction.email,
        transaction.plan,
        transaction.amount.toFixed(2),
        transaction.date,
        transaction.id,
        transaction.status,
      ]
    );

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replaceAll('"', '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "payments-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
  }

  // ============================================
  // RESET FILTERS
  // ============================================

  function resetFilters() {
    setStatusFilter("all");
    setPlanFilter("all");
  }

  const hasActiveFilters =
    statusFilter !== "all" ||
    planFilter !== "all";

  // ============================================
  // UI
  // ============================================

  return (
    <main className="min-h-screen bg-[#09090b] p-2 text-[#e7e7ea] sm:p-3">

      <div className="mx-auto min-h-[calc(100vh-16px)] max-w-[1440px] overflow-hidden rounded-xl border border-[#27272b] bg-[#0d0d10] sm:min-h-[calc(100vh-24px)]">

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <header className="flex h-[39px] items-center justify-between border-b border-[#242428] px-4 sm:px-5">

          {/* Search */}
          <div className="relative w-[196px] max-w-[55vw]">

            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#b8b8c0]" />

            <Input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search transactions, users, or IDs..."
              className="h-[23px] rounded-md border-[#29292f] bg-[#101014] pl-7 text-[12px] text-[#e7e7ea] placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#55555f]"
            />

          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-4 text-[#c8c8ce]">

            <button
              aria-label="Notifications"
              className="hover:text-white"
            >
              <Bell className="h-[14px] w-[14px]" />
            </button>

            <button
              aria-label="Help"
              className="hover:text-white"
            >
              <CircleHelp className="h-[14px] w-[14px]" />
            </button>

            <div className="h-5 w-px bg-[#303036]" />

            <button className="flex items-center gap-2 text-[12px] text-[#e2e2e6] hover:text-white">
              Admin View
              <ChevronDown className="h-3 w-3" />
            </button>

          </div>

        </header>

        {/* ================================== */}
        {/* MAIN CONTENT */}
        {/* ================================== */}

        <section className="px-4 pb-8 pt-4 sm:px-5">

          {/* Page Heading */}
          <div>

            <h1 className="text-[17px] font-semibold leading-5 tracking-[-0.025em] text-[#ededf0]">
              Payments &amp; Subscriptions
            </h1>

            <p className="mt-0.5 text-[12px] text-[#96969f]">
              Comprehensive overview of platform revenue and active subscriptions.
            </p>

          </div>

          {loadError && (
            <p className="mt-3 rounded-lg border border-[#79272c] bg-[#32191c] px-4 py-2 text-[15px] text-red-400">
              {loadError}
            </p>
          )}

          {/* ================================== */}
          {/* ANALYTICS CARDS */}
          {/* ================================== */}

          <div className="mt-3 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 xl:grid-cols-4">

            <MetricCard
              icon={<CreditCard className="h-[14px] w-[14px]" />}
              label="Total Revenue"
              value={loading ? "—" : currency(metrics.totalRevenue)}
              change={`${metrics.paidCount} paid`}
              positive={true}
            />

            <MetricCard
              icon={<CalendarDays className="h-[14px] w-[14px]" />}
              label="Monthly Revenue"
              value={loading ? "—" : currency(metrics.monthRevenue)}
              change="This month"
              positive={true}
            />

            <MetricCard
              icon={<UserRound className="h-[14px] w-[14px]" />}
              label="Active Subscribers"
              value={loading ? "—" : activeSubscribers.toLocaleString()}
              change="Unexpired plans"
              positive={true}
            />

            <MetricCard
              icon={<Building2 className="h-[14px] w-[14px]" />}
              label="Total Transactions"
              value={loading ? "—" : metrics.totalCount.toLocaleString()}
              change="All records"
              positive={false}
            />

          </div>

          {/* ================================== */}
          {/* RECENT TRANSACTIONS */}
          {/* ================================== */}

          <section className="mt-[14px] overflow-hidden rounded-[10px] border border-[#29292e] bg-[#121216]">

            {/* Table Header */}
            <div className="flex min-h-[49px] items-center justify-between gap-3 border-b border-[#29292e] px-3.5 py-2">

              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#e8e8ec]">
                Recent Transactions
              </h2>

              <div className="flex items-center gap-2">

                {/* Filter Button */}
                <Button
                  variant="outline"
                  onClick={() => setFilterOpen(true)}
                  className="h-[21px] rounded-md border-[#303036] bg-[#17171b] px-2 text-[12px] font-normal text-[#d0d0d6] hover:bg-[#222228] hover:text-white"
                >

                  <SlidersHorizontal className="mr-1 h-[10px] w-[10px]" />

                  Filter

                  {hasActiveFilters && (
                    <span className="ml-1 h-1.5 w-1.5 rounded-full bg-[#20d879]" />
                  )}

                </Button>

                {/* Export CSV Button */}
                <Button
                  onClick={exportCSV}
                  className="h-[21px] rounded-md bg-[#f4f4f5] px-2 text-[12px] font-medium text-[#101014] hover:bg-white"
                >

                  <Download className="mr-1 h-[10px] w-[10px]" />

                  Export CSV

                </Button>

              </div>

            </div>

            {/* Transactions Table */}
            <div className="overflow-x-auto">

              <table className="w-full min-w-[690px] border-collapse text-left">

                {/* Table Columns */}
                <thead>

                  <tr className="h-[27px] border-b border-[#29292e] bg-[#1a1a1f]">

                    {[
                      "USER EMAIL",
                      "PLAN",
                      "AMOUNT",
                      "DATE",
                      "TRANSACTION ID",
                      "STATUS",
                    ].map((heading) => (

                      <th
                        key={heading}
                        className="px-2.5 text-[11px] font-medium tracking-[0.055em] text-[#777781]"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>

                {/* Table Body */}
                <tbody>

                  {!loading &&
                    filteredTransactions.map((transaction) => (

                    <tr
                      key={transaction.id}
                      className="h-[39px] border-b border-[#26262b] text-[12px] transition-colors last:border-b-0 hover:bg-[#19191e]"
                    >

                      {/* User Email */}
                      <td className="px-2.5">

                        <div className="flex items-center gap-2">

                          <div
                            className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-1 ring-white/10 ${transaction.avatarClass}`}
                          >
                            {transaction.initials}
                          </div>

                          <span className="whitespace-nowrap text-[#e1e1e6]">
                            {transaction.email}
                          </span>

                        </div>

                      </td>

                      {/* Plan */}
                      <td className="px-2.5">

                        <span className="rounded-full border border-[#303036] bg-[#242429] px-2 py-[2px] text-[11px] text-[#d0d0d6]">
                          {transaction.plan}
                        </span>

                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-2.5 text-[#e2e2e7]">
                        {currency(transaction.amount)}
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-2.5">

                        <div className="flex items-center gap-2 text-[#a1a1aa]">

                          <span>
                            {transaction.date}
                          </span>

                          <span className="text-[#55555e]">
                            •
                          </span>

                          <span className="whitespace-nowrap text-[#686871]">
                            {transaction.relativeDate}
                          </span>

                        </div>

                      </td>

                      {/* Transaction ID */}
                      <td className="whitespace-nowrap px-2.5 text-[11px] text-[#92929b]">
                        {transaction.id}
                      </td>

                      {/* Status */}
                      <td className="px-2.5">

                        <StatusBadge
                          status={transaction.status}
                        />

                      </td>

                    </tr>

                  ))}

                  {/* Loading / Empty State */}
                  {(loading || filteredTransactions.length === 0) && (

                    <tr>

                      <td
                        colSpan={6}
                        className="h-20 text-center text-[13px] text-[#85858e]"
                      >
                        {loading
                          ? "Loading transactions…"
                          : "No transactions match your search or filters."}
                      </td>

                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          </section>

        </section>

      </div>

      {/* ================================== */}
      {/* FILTER DIALOG */}
      {/* ================================== */}

      <Dialog
        open={filterOpen}
        onOpenChange={setFilterOpen}
      >

        <DialogContent className="border-[#303036] bg-[#151519] text-[#ededf0] sm:max-w-[360px]">

          <DialogHeader>

            <DialogTitle className="text-sm">
              Filter transactions
            </DialogTitle>

            <DialogDescription className="text-xs text-[#9999a2]">
              Narrow down transactions by payment status and subscription plan.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4 py-2">

            {/* Status Filter */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Payment status
              </Label>

              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-9 border-[#303036] bg-[#101014] text-xs">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>

                <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                  <SelectItem value="all">
                    All statuses
                  </SelectItem>

                  <SelectItem value="success">
                    Success
                  </SelectItem>

                  <SelectItem value="pending">
                    Pending
                  </SelectItem>

                  <SelectItem value="failed">
                    Failed
                  </SelectItem>

                </SelectContent>

              </Select>

            </div>

            {/* Plan Filter */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Subscription plan
              </Label>

              <Select
                value={planFilter}
                onValueChange={(value) =>
                  setPlanFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-9 border-[#303036] bg-[#101014] text-xs">
                  <SelectValue placeholder="All plans" />
                </SelectTrigger>

                <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                  <SelectItem value="all">
                    All plans
                  </SelectItem>

                  {planOptions.map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}

                </SelectContent>

              </Select>

            </div>

          </div>

          {/* Dialog Footer */}
          <DialogFooter className="flex-row justify-between sm:justify-between">

            <Button
              variant="ghost"
              onClick={resetFilters}
              className="text-xs text-[#bdbdc5] hover:bg-[#25252b] hover:text-white"
            >

              <X className="mr-1 h-3 w-3" />

              Reset filters

            </Button>

            <Button
              onClick={() => setFilterOpen(false)}
              className="bg-white text-xs text-black hover:bg-[#e5e5e5]"
            >
              Apply filters
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </main>
  );
}

// ============================================
// ANALYTICS CARD COMPONENT
// ============================================

function MetricCard({
  icon,
  label,
  value,
  change,
  positive,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  change: string;
  positive: boolean;
}) {
  return (

    <div className="min-h-[97px] rounded-[9px] border border-[#29292e] bg-[#131317] px-3.5 py-3">

      <div className="flex items-start justify-between">

        <div className="flex h-[22px] w-[22px] items-center justify-center rounded-[5px] bg-[#242429] text-[#e0e0e5]">
          {icon}
        </div>

        <span
          className={`pt-0.5 text-[11px] font-medium ${
            positive
              ? "text-[#16d878]"
              : "text-[#f0a000]"
          }`}
        >
          {change}
        </span>

      </div>

      <p className="mt-2 text-[11px] text-[#9999a2]">
        {label}
      </p>

      <p className="mt-1 text-[19px] font-semibold leading-5 tracking-[-0.035em] text-[#e9e9ed]">
        {value}
      </p>

    </div>

  );
}

// ============================================
// TRANSACTION STATUS BADGE
// ============================================

function StatusBadge({
  status,
}: {
  status: PaymentStatus;
}) {

  const styles: Record<PaymentStatus, string> = {
    Success:
      "border-[#075c36] bg-[#06291c] text-[#17d978]",

    Pending:
      "border-[#6b4a08] bg-[#302208] text-[#f3ad19]",

    Failed:
      "border-[#6b2525] bg-[#301818] text-[#f06b6b]",
  };

  const dotStyles: Record<PaymentStatus, string> = {
    Success: "bg-[#17d978]",
    Pending: "bg-[#f3ad19]",
    Failed: "bg-[#f06b6b]",
  };

  return (

    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] font-medium ${styles[status]}`}
    >

      <span
        className={`h-[4px] w-[4px] rounded-full ${dotStyles[status]}`}
      />

      {status}

    </span>

  );

}