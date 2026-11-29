
"use client";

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
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getUsers } from "@/lib/api/user";

const stats = [
  {
    title: "Total Users",
    value: "124,892",
    change: "+12%",
    icon: UserRound,
    positive: true,
  },
  {
    title: "Total Recruiters",
    value: "12,405",
    change: "+8%",
    icon: Users,
    positive: true,
  },
  {
    title: "Total Companies",
    value: "4,281",
    change: "−0%",
    icon: Building2,
    positive: false,
  },
  {
    title: "Jobs Posted",
    value: "8,920",
    change: "+24%",
    icon: BriefcaseBusiness,
    positive: true,
  },
  {
    title: "Platform Revenue",
    value: "$245,800",
    change: "+18.5%",
    icon: Wallet,
    positive: true,
  },
];

const transactions = [
  {
    name: "marcus.k@techcorp.io",
    company: "TechCorp Inc.",
    plan: "Enterprise Monthly",
    id: "#TXN-902341",
    amount: "$1,299.00",
    date: "Oct 24, 2023, 14:20",
    status: "Success",
    avatar: "https://i.pravatar.cc/100?img=12",
  },
  {
    name: "sarah.l@creativestudio.com",
    company: "Creative Studio",
    plan: "Professional Annual",
    id: "#TXN-882103",
    amount: "$499.00",
    date: "Oct 24, 2023, 11:05",
    status: "Success",
    avatar: "https://i.pravatar.cc/100?img=47",
  },
  {
    name: "j.doe@freelance.org",
    company: "Independent",
    plan: "Starter Monthly",
    id: "#TXN-774129",
    amount: "$49.00",
    date: "Oct 23, 2023, 16:45",
    status: "Pending",
    avatar: "https://i.pravatar.cc/100?img=13",
  },
  {
    name: "admin@retailglobal.net",
    company: "Retail Global",
    plan: "Enterprise Monthly",
    id: "#TXN-552014",
    amount: "$1,299.00",
    date: "Oct 23, 2023, 09:12",
    status: "Failed",
    avatar: "https://i.pravatar.cc/100?img=44",
  },
];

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

export default function AdminDashboardPage() {

  const users = getUsers();
  
  return (
    <div className="min-h-screen bg-[#0d0d0f] p-1 text-[#e5e5e7]">
      <div className="min-h-[calc(100vh-8px)] overflow-hidden rounded-xl border border-[#242428] bg-[#0d0d0f]">

        {/* Top Navigation */}
        <header className="flex h-[50px] items-center justify-between border-b border-[#242428] px-6">
          <div className="relative w-full max-w-[258px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a1aa]" />
            <Input
              placeholder="Global search..."
              className="h-[30px] border-[#29292e] bg-[#101012] pl-8 text-[11px] text-white placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#44444a]"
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
              <h1 className="text-[17px] font-semibold tracking-tight text-[#e5e5e7]">
                Dashboard Overview
              </h1>
              <p className="text-[11px] text-[#92929d]">
                Real-time platform performance and growth metrics.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-[27px] gap-2 border-[#303036] bg-[#19191d] px-3 text-[10px] font-normal text-[#dedee2] hover:bg-[#242429] hover:text-white"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Last 30 Days
              </Button>

              <Button
                className="h-[27px] gap-2 bg-[#f4f4f5] px-4 text-[10px] font-medium text-[#111113] hover:bg-white"
              >
                Export Report
              </Button>
            </div>
          </section>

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
                      className={`text-[10px] font-medium ${
                        stat.positive ? "text-emerald-400" : "text-[#92929d]"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>

                  <div className="mt-[11px]">
                    <p className="text-[11px] text-[#a1a1aa]">
                      {stat.title}
                    </p>

                    <h2 className="mt-0.5 text-[21px] font-semibold leading-tight tracking-tight text-[#e5e5e7]">
                      {stat.value}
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
              <h2 className="text-[17px] font-semibold tracking-tight text-[#e5e5e7]">
                Recent Subscription Transactions
              </h2>

              <button className="text-[10px] font-medium text-[#e5e5e7] transition hover:text-white">
                View All Activity
              </button>
            </div>

            {/* Transactions Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="h-[36px] border-b border-[#29292e] bg-[#19191d]">
                    <th className="w-[26%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      User/Recruiter
                    </th>
                    <th className="w-[17%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Plan Type
                    </th>
                    <th className="w-[15%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Transaction ID
                    </th>
                    <th className="w-[12%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Amount
                    </th>
                    <th className="w-[16%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Date
                    </th>
                    <th className="w-[14%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="h-[51px] border-b border-[#242428] transition-colors last:border-0 hover:bg-[#19191d]"
                    >
                      {/* User */}
                      <td className="px-3">
                        <div className="flex items-center gap-[10px]">
                          <Avatar className="h-[26px] w-[26px]">
                            <AvatarImage
                              src={transaction.avatar}
                              alt={transaction.name}
                            />
                            <AvatarFallback className="bg-[#333338] text-[9px] text-white">
                              {transaction.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium text-[#e4e4e7]">
                              {transaction.name}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#85858f]">
                              {transaction.company}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Plan */}
                      <td className="px-3">
                        <Badge
                          variant="secondary"
                          className="whitespace-nowrap rounded-full border border-[#39393f] bg-[#29292e] px-2 py-0.5 text-[10px] font-normal text-[#d0d0d5] hover:bg-[#29292e]"
                        >
                          {transaction.plan}
                        </Badge>
                      </td>

                      {/* Transaction ID */}
                      <td className="px-3">
                        <span className="font-mono text-[10px] text-[#a1a1aa]">
                          {transaction.id}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="px-3">
                        <span className="text-[10px] text-[#dedee2]">
                          {transaction.amount}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-3">
                        <span className="whitespace-nowrap text-[10px] text-[#a1a1aa]">
                          {transaction.date}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3">
                        <div
                          className={`flex items-center gap-2 text-[10px] font-medium ${statusStyles[transaction.status]}`}
                        >
                          <span
                            className={`h-[5px] w-[5px] rounded-full ${statusDots[transaction.status]}`}
                          />
                          {transaction.status}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}