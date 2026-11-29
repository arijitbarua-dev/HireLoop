
"use client";

import { useMemo, useState } from "react";

import {
  Search,
  Bell,
  CircleHelp,
  ChevronDown,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

type UserRole = "Seeker" | "Recruiter";
type UserStatus = "Active" | "Suspended";

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  joinDate: string;
  status: UserStatus;
  avatar: string;
};

const initialUsers: User[] = [
  {
    id: 1,
    name: "Jordan Davis",
    email: "jordan.davis@example.com",
    role: "Seeker",
    joinDate: "Oct 12, 2023",
    status: "Active",
    avatar: "https://i.pravatar.cc/100?img=12",
  },
  {
    id: 2,
    name: "Elena Rodriguez",
    email: "elena.r@talentflow.io",
    role: "Recruiter",
    joinDate: "Sep 28, 2023",
    status: "Active",
    avatar: "https://i.pravatar.cc/100?img=47",
  },
  {
    id: 3,
    name: "Marcus Webb",
    email: "m.webb@outlook.com",
    role: "Seeker",
    joinDate: "Aug 05, 2023",
    status: "Suspended",
    avatar: "https://i.pravatar.cc/100?img=13",
  },
  {
    id: 4,
    name: "Tom Hiddleston",
    email: "t.hiddles@loki-tech.com",
    role: "Recruiter",
    joinDate: "Nov 01, 2023",
    status: "Active",
    avatar: "https://i.pravatar.cc/100?img=44",
  },
];

const stats = [
  {
    title: "Total Active Users",
    value: "12,842",
    description: "+12% vs last month",
    color: "text-emerald-400",
  },
  {
    title: "Recruiter Growth",
    value: "843",
    description: "High demand",
    color: "text-emerald-400",
  },
  {
    title: "Suspended Accounts",
    value: "124",
    description: "0.8% of total",
    color: "text-[#a1a1aa]",
  },
  {
    title: "New Signups (24h)",
    value: "42",
    description: "Steady activity",
    color: "text-amber-400",
  },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All Roles");

  // Search and filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        selectedRole === "All Roles" || user.role === selectedRole;

      return matchesSearch && matchesRole;
    });
  }, [users, search, selectedRole]);

  // Toggle user role
  const toggleRole = (id: number) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              role: user.role === "Seeker" ? "Recruiter" : "Seeker",
            }
          : user
      )
    );
  };

  // Toggle user status
  const toggleStatus = (id: number) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              status:
                user.status === "Active" ? "Suspended" : "Active",
            }
          : user
      )
    );
  };

  // Delete user
  const deleteUser = (id: number) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0d0d0f] p-1 text-[#e5e5e7]">
      <div className="min-h-[calc(100vh-8px)] overflow-hidden rounded-xl border border-[#242428] bg-[#0d0d0f]">

        {/* Top Navigation */}
        <header className="flex h-[46px] items-center justify-between border-b border-[#242428] px-6">

          {/* Search */}
          <div className="relative w-full max-w-[258px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a1aa]" />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email..."
              className="h-[30px] border-[#29292e] bg-[#101012] pl-8 text-[11px] text-white placeholder:text-[#85858f] focus-visible:ring-1 focus-visible:ring-[#44444a]"
            />
          </div>

          {/* Navigation Actions */}
          <div className="flex shrink-0 items-center gap-5">
            <button className="relative text-[#a1a1aa] transition hover:text-white">
              <Bell className="h-[17px] w-[17px]" />
            </button>

            <button className="text-[#a1a1aa] transition hover:text-white">
              <CircleHelp className="h-[17px] w-[17px]" />
            </button>

            <div className="h-6 w-px bg-[#303036]" />

            <button className="flex items-center gap-2 text-[11px] text-[#a1a1aa] transition hover:text-white">
              Manage Roles
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        <main className="space-y-[19px] px-[26px] pb-8 pt-[20px]">

          {/* Page Heading */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[17px] font-semibold tracking-tight text-[#e5e5e7]">
                User Management
              </h1>

              <p className="text-[11px] text-[#92929d]">
                Review, filter, and manage platform access for all users.
              </p>
            </div>

            <div className="flex items-center gap-[10px]">

              {/* Role Filter */}
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="h-[38px] w-[99px] appearance-none rounded-lg border border-[#29292e] bg-[#101012] px-5 pr-8 text-[10px] text-[#e5e5e7] outline-none transition hover:border-[#44444a] focus:border-[#55555c]"
                >
                  <option>All Roles</option>
                  <option>Seeker</option>
                  <option>Recruiter</option>
                </select>

                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a1a1aa]" />
              </div>

              {/* Export */}
              <Button
                onClick={() => {
                  const csv = [
                    ["Name", "Email", "Role", "Join Date", "Status"],
                    ...filteredUsers.map((u) => [
                      u.name,
                      u.email,
                      u.role,
                      u.joinDate,
                      u.status,
                    ]),
                  ]
                    .map((row) => row.join(","))
                    .join("\n");

                  const blob = new Blob([csv], {
                    type: "text/csv;charset=utf-8;",
                  });

                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");

                  link.href = url;
                  link.download = "users-list.csv";
                  link.click();

                  URL.revokeObjectURL(url);
                }}
                className="h-[27px] bg-[#f4f4f5] px-4 text-[10px] font-medium text-[#111113] hover:bg-white"
              >
                Export List
              </Button>
            </div>
          </section>

          {/* Statistics Cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="flex min-h-[108px] flex-col justify-center rounded-xl border border-[#252529] bg-[#141416] px-5 py-4 transition-colors hover:border-[#3a3a40]"
              >
                <p className="text-[11px] text-[#a1a1aa]">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-[21px] font-semibold leading-tight tracking-tight text-[#e5e5e7]">
                  {stat.value}
                </h2>

                <p className={`mt-2 text-[10px] font-medium ${stat.color}`}>
                  {stat.description}
                </p>
              </div>
            ))}
          </section>

          {/* Users Table */}
          <section className="overflow-hidden rounded-xl border border-[#28282d] bg-[#141416]">

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">

                {/* Table Header */}
                <thead>
                  <tr className="h-[36px] border-b border-[#29292e] bg-[#19191d]">
                    <th className="w-[16%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      User Name
                    </th>

                    <th className="w-[24%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Email Address
                    </th>

                    <th className="w-[14%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Role
                    </th>

                    <th className="w-[14%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Join Date
                    </th>

                    <th className="w-[14%] px-3 text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Status
                    </th>

                    <th className="w-[18%] px-3 text-right text-[9px] font-medium uppercase tracking-wide text-[#777780]">
                      Actions
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className={`h-[51px] border-b border-[#242428] transition-colors last:border-0 hover:bg-[#19191d] ${
                        user.status === "Suspended" ? "opacity-60" : ""
                      }`}
                    >
                      {/* User Name */}
                      <td className="px-3">
                        <div className="flex items-center gap-[10px]">
                          <Avatar className="h-[26px] w-[26px]">
                            <AvatarImage
                              src={user.avatar}
                              alt={user.name}
                            />

                            <AvatarFallback className="bg-[#333338] text-[9px] text-white">
                              {user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>

                          <span className="whitespace-nowrap text-[11px] font-medium text-[#e4e4e7]">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-3">
                        <span className="whitespace-nowrap text-[11px] text-[#a1a1aa]">
                          {user.email}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="px-3">
                        {user.role === "Recruiter" ? (
                          <Badge className="gap-1 rounded-full border border-[#454080] bg-[#29264b] px-2 py-0.5 text-[10px] font-normal text-[#a5a0ff] hover:bg-[#29264b]">
                            <BriefcaseBusiness className="h-[10px] w-[10px]" />
                            Recruiter
                          </Badge>
                        ) : (
                          <Badge className="gap-1 rounded-full border border-[#35353a] bg-[#29292e] px-2 py-0.5 text-[10px] font-normal text-[#c4c4ca] hover:bg-[#29292e]">
                            <UserRound className="h-[10px] w-[10px]" />
                            Seeker
                          </Badge>
                        )}
                      </td>

                      {/* Join Date */}
                      <td className="px-3">
                        <span className="whitespace-nowrap text-[10px] text-[#a1a1aa]">
                          {user.joinDate}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3">
                        {user.status === "Active" ? (
                          <Badge className="gap-1.5 rounded-full border border-[#145c39] bg-[#102b20] px-2 py-0.5 text-[10px] font-normal text-emerald-400 hover:bg-[#102b20]">
                            <span className="h-[5px] w-[5px] rounded-full bg-emerald-400" />
                            Active
                          </Badge>
                        ) : (
                          <Badge className="gap-1.5 rounded-full border border-[#79272c] bg-[#32191c] px-2 py-0.5 text-[10px] font-normal text-red-400 hover:bg-[#32191c]">
                            <span className="h-[5px] w-[5px] rounded-full bg-red-400" />
                            Suspended
                          </Badge>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-3">
                        <div className="flex items-center justify-end gap-3 whitespace-nowrap">

                          <button
                            onClick={() => toggleRole(user.id)}
                            className="text-[10px] text-[#a1a1aa] transition hover:text-white"
                          >
                            Make {user.role === "Seeker" ? "Recruiter" : "Seeker"}
                          </button>

                          <button
                            onClick={() => toggleStatus(user.id)}
                            className={`text-[10px] transition hover:opacity-80 ${
                              user.status === "Active"
                                ? "text-red-500"
                                : "text-emerald-400"
                            }`}
                          >
                            {user.status === "Active" ? "Suspend" : "Activate"}
                          </button>

                          {user.status === "Suspended" && (
                            <button
                              onClick={() => deleteUser(user.id)}
                              className="text-[10px] text-[#a1a1aa] transition hover:text-white"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Empty State */}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="h-24 text-center text-[12px] text-[#85858f]"
                      >
                        No users found.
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