
"use client";

import { useMemo, useState } from "react";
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

// ============================================
// TYPES
// ============================================

type PaymentStatus = "Success" | "Pending" | "Failed";

type Transaction = {
  id: string;
  email: string;
  initials: string;
  avatarClass: string;
  plan: "Enterprise" | "Pro" | "Starter";
  amount: number;
  date: string;
  relativeDate: string;
  status: PaymentStatus;
};

// ============================================
// INITIAL TRANSACTION DATA
// ============================================

const initialTransactions: Transaction[] = [
  {
    id: "TXN-882910443",
    email: "jordan.daniels@enterprise.co",
    initials: "JD",
    avatarClass: "bg-[#c7b7a7] text-[#382d27]",
    plan: "Enterprise",
    amount: 4500,
    date: "May 19, 2026",
    relativeDate: "Just now",
    status: "Success",
  },
  {
    id: "TXN-773418291",
    email: "sarah.k@techflow.io",
    initials: "SK",
    avatarClass: "bg-[#8c9b79] text-[#18251b]",
    plan: "Pro",
    amount: 299,
    date: "May 18, 2026",
    relativeDate: "1 day ago",
    status: "Success",
  },
  {
    id: "TXN-110294857",
    email: "marcus.lee@gmail.com",
    initials: "ML",
    avatarClass: "bg-[#8b7065] text-[#271b18]",
    plan: "Starter",
    amount: 49,
    date: "May 17, 2026",
    relativeDate: "2 days ago",
    status: "Pending",
  },
  {
    id: "TXN-009485712",
    email: "e.lopez@globalfoundries.com",
    initials: "EL",
    avatarClass: "bg-[#8d9bdf] text-[#1e2855]",
    plan: "Enterprise",
    amount: 12000,
    date: "May 10, 2026",
    relativeDate: "9 days ago",
    status: "Failed",
  },
];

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
  const [transactions] = useState<Transaction[]>(
    initialTransactions
  );

  const [search, setSearch] = useState("");

  const [filterOpen, setFilterOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");

  const [planFilter, setPlanFilter] = useState("all");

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
              className="h-[23px] rounded-md border-[#29292f] bg-[#101014] pl-7 text-[9px] text-[#e7e7ea] placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#55555f]"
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

            <button className="flex items-center gap-2 text-[9px] text-[#e2e2e6] hover:text-white">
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

            <h1 className="text-[14px] font-semibold leading-5 tracking-[-0.025em] text-[#ededf0]">
              Payments &amp; Subscriptions
            </h1>

            <p className="mt-0.5 text-[9px] text-[#96969f]">
              Comprehensive overview of platform revenue and active subscriptions.
            </p>

          </div>

          {/* ================================== */}
          {/* ANALYTICS CARDS */}
          {/* ================================== */}

          <div className="mt-3 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 xl:grid-cols-4">

            <MetricCard
              icon={<CreditCard className="h-[14px] w-[14px]" />}
              label="Total Revenue"
              value="$1,284,500"
              change="+12.4%"
              positive={true}
            />

            <MetricCard
              icon={<CalendarDays className="h-[14px] w-[14px]" />}
              label="Monthly Revenue"
              value="$94,210"
              change="+8.1%"
              positive={true}
            />

            <MetricCard
              icon={<UserRound className="h-[14px] w-[14px]" />}
              label="Active Pro Users"
              value="12,408"
              change="+2.3%"
              positive={false}
            />

            <MetricCard
              icon={<Building2 className="h-[14px] w-[14px]" />}
              label="Active Enterprise Users"
              value="842"
              change="+15.7%"
              positive={true}
            />

          </div>

          {/* ================================== */}
          {/* RECENT TRANSACTIONS */}
          {/* ================================== */}

          <section className="mt-[14px] overflow-hidden rounded-[10px] border border-[#29292e] bg-[#121216]">

            {/* Table Header */}
            <div className="flex min-h-[49px] items-center justify-between gap-3 border-b border-[#29292e] px-3.5 py-2">

              <h2 className="text-[13px] font-semibold tracking-[-0.02em] text-[#e8e8ec]">
                Recent Transactions
              </h2>

              <div className="flex items-center gap-2">

                {/* Filter Button */}
                <Button
                  variant="outline"
                  onClick={() => setFilterOpen(true)}
                  className="h-[21px] rounded-md border-[#303036] bg-[#17171b] px-2 text-[9px] font-normal text-[#d0d0d6] hover:bg-[#222228] hover:text-white"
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
                  className="h-[21px] rounded-md bg-[#f4f4f5] px-2 text-[9px] font-medium text-[#101014] hover:bg-white"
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
                        className="px-2.5 text-[7px] font-medium tracking-[0.055em] text-[#777781]"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>

                {/* Table Body */}
                <tbody>

                  {filteredTransactions.map((transaction) => (

                    <tr
                      key={transaction.id}
                      className="h-[39px] border-b border-[#26262b] text-[9px] transition-colors last:border-b-0 hover:bg-[#19191e]"
                    >

                      {/* User Email */}
                      <td className="px-2.5">

                        <div className="flex items-center gap-2">

                          <div
                            className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full text-[7px] font-semibold ring-1 ring-white/10 ${transaction.avatarClass}`}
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

                        <span className="rounded-full border border-[#303036] bg-[#242429] px-2 py-[2px] text-[7px] text-[#d0d0d6]">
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
                      <td className="whitespace-nowrap px-2.5 text-[8px] text-[#92929b]">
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

                  {/* Empty State */}
                  {filteredTransactions.length === 0 && (

                    <tr>

                      <td
                        colSpan={6}
                        className="h-20 text-center text-[10px] text-[#85858e]"
                      >
                        No transactions match your search or filters.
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

                  <SelectItem value="enterprise">
                    Enterprise
                  </SelectItem>

                  <SelectItem value="pro">
                    Pro
                  </SelectItem>

                  <SelectItem value="starter">
                    Starter
                  </SelectItem>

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
          className={`pt-0.5 text-[8px] font-medium ${
            positive
              ? "text-[#16d878]"
              : "text-[#f0a000]"
          }`}
        >
          {change}
        </span>

      </div>

      <p className="mt-2 text-[8px] text-[#9999a2]">
        {label}
      </p>

      <p className="mt-1 text-[16px] font-semibold leading-5 tracking-[-0.035em] text-[#e9e9ed]">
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
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[7px] font-medium ${styles[status]}`}
    >

      <span
        className={`h-[4px] w-[4px] rounded-full ${dotStyles[status]}`}
      />

      {status}

    </span>

  );

}