
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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

import { toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import {
  getPlatformUsers,
  setUserRole,
  suspendUser,
  activateUser,
  removeUser,
  type PlatformUser,
} from "@/lib/actions/users";

type UserRole = "Seeker" | "Recruiter" | "Admin";
type UserStatus = "Active" | "Suspended";

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  joinDate: string;
  createdAt: number;
  joinedRecently: boolean;
  status: UserStatus;
  avatar: string;
};

const displayRole = (role: string | undefined): UserRole => {
  const normalized = String(role || "seeker").toLowerCase();
  if (normalized === "admin") return "Admin";
  if (normalized === "recruiter") return "Recruiter";
  return "Seeker";
};

const formatJoinDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const toUser = (record: PlatformUser): User => {
  const createdAt = Date.parse(record.createdAt);
  const timestamp = Number.isNaN(createdAt) ? 0 : createdAt;

  return {
    id: String(record._id),
    name: record.name || "Unknown",
    email: record.email || "",
    role: displayRole(record.role),
    joinDate: formatJoinDate(record.createdAt),
    createdAt: timestamp,
    // Computed while data is fetched (not during render)
    joinedRecently: timestamp > 0 && timestamp > Date.now() - 24 * 60 * 60 * 1000,
    status: record.banned ? "Suspended" : "Active",
    avatar: record.image || "",
  };
};

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = String(
    (session?.user as { id?: string } | undefined)?.id ?? ""
  );

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All Roles");

  // Load all platform users from the database
  const applyUsers = useCallback(
    (result: Awaited<ReturnType<typeof getPlatformUsers>>) => {
      if (!result.success) {
        setLoadError(result.error || "Failed to load users.");
        setLoading(false);
        return;
      }

      setLoadError(null);
      setUsers((result.data ?? []).map(toUser));
      setLoading(false);
    },
    []
  );

  const loadUsers = useCallback(() => {
    getPlatformUsers().then(applyUsers);
  }, [applyUsers]);

  useEffect(() => {
    let cancelled = false;

    getPlatformUsers().then((result) => {
      if (!cancelled) applyUsers(result);
    });

    return () => {
      cancelled = true;
    };
  }, [applyUsers]);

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

  // Database-backed statistics
  const stats = useMemo(() => {
    const active = users.filter((user) => user.status === "Active").length;
    const recruiters = users.filter(
      (user) => user.role === "Recruiter"
    ).length;
    const suspended = users.length - active;
    const newSignups = users.filter(
      (user) => user.joinedRecently
    ).length;

    return [
      {
        title: "Total Active Users",
        value: active.toLocaleString(),
        description: "Currently able to sign in",
        color: "text-emerald-400",
      },
      {
        title: "Recruiter Growth",
        value: recruiters.toLocaleString(),
        description: "Recruiter accounts",
        color: "text-emerald-400",
      },
      {
        title: "Suspended Accounts",
        value: suspended.toLocaleString(),
        description: "Banned from signing in",
        color: "text-[#a1a1aa]",
      },
      {
        title: "New Signups (24h)",
        value: newSignups.toLocaleString(),
        description: "Last 24 hours",
        color: "text-amber-400",
      },
    ];
  }, [users]);

  // Change a user's role in the database via better-auth
  const changeRole = async (user: User) => {
    const nextRole = user.role === "Seeker" ? "recruiter" : "seeker";

    setBusyId(user.id);
    const result = await setUserRole(user.id, nextRole);
    setBusyId(null);

    if (!result.success) {
      toast.add({
        type: "error",
        title: "Failed to update role",
        description: result.error || "Please try again.",
      });
      return;
    }

    toast.add({
      type: "success",
      title: "Role updated",
      description: `${user.name} is now a ${nextRole}.`,
    });
    loadUsers();
  };

  // Suspend / reactivate an account
  const changeStatus = async (user: User) => {
    const suspending = user.status === "Active";

    setBusyId(user.id);
    const result = suspending
      ? await suspendUser(user.id)
      : await activateUser(user.id);
    setBusyId(null);

    if (!result.success) {
      toast.add({
        type: "error",
        title: suspending ? "Failed to suspend user" : "Failed to activate user",
        description: result.error || "Please try again.",
      });
      return;
    }

    toast.add({
      type: "success",
      title: suspending ? "User suspended" : "User activated",
      description: suspending
        ? `${user.email} can no longer sign in.`
        : `${user.email} can sign in again.`,
    });
    loadUsers();
  };

  // Permanently delete an account
  const deleteUser = async (user: User) => {
    setBusyId(user.id);
    const result = await removeUser(user.id);
    setBusyId(null);

    if (!result.success) {
      toast.add({
        type: "error",
        title: "Failed to delete user",
        description: result.error || "Please try again.",
      });
      return;
    }

    toast.add({
      type: "success",
      title: "User deleted",
      description: `${user.email} has been removed.`,
    });
    loadUsers();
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
              className="h-[30px] border-[#29292e] bg-[#101012] pl-8 text-[14px] text-white placeholder:text-[#85858f] focus-visible:ring-1 focus-visible:ring-[#44444a]"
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

            <button className="flex items-center gap-2 text-[14px] text-[#a1a1aa] transition hover:text-white">
              Manage Roles
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        <main className="space-y-[19px] px-[26px] pb-8 pt-[20px]">

          {/* Page Heading */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-[#e5e5e7]">
                User Management
              </h1>

              <p className="text-[14px] text-[#92929d]">
                Review, filter, and manage platform access for all users.
              </p>
            </div>

            <div className="flex items-center gap-[10px]">

              {/* Role Filter */}
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="h-[38px] w-[110px] appearance-none rounded-lg border border-[#29292e] bg-[#101012] px-5 pr-8 text-[13px] text-[#e5e5e7] outline-none transition hover:border-[#44444a] focus:border-[#55555c]"
                >
                  <option>All Roles</option>
                  <option>Seeker</option>
                  <option>Recruiter</option>
                  <option>Admin</option>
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
                className="h-[27px] bg-[#f4f4f5] px-4 text-[13px] font-medium text-[#111113] hover:bg-white"
              >
                Export List
              </Button>
            </div>
          </section>

          {loadError && (
            <p className="rounded-lg border border-[#79272c] bg-[#32191c] px-4 py-2 text-[15px] text-red-400">
              {loadError}
            </p>
          )}

          {/* Statistics Cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="flex min-h-[108px] flex-col justify-center rounded-xl border border-[#252529] bg-[#141416] px-5 py-4 transition-colors hover:border-[#3a3a40]"
              >
                <p className="text-[14px] text-[#a1a1aa]">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight text-[#e5e5e7]">
                  {loading ? "—" : stat.value}
                </h2>

                <p className={`mt-2 text-[13px] font-medium ${stat.color}`}>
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
                    <th className="w-[16%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      User Name
                    </th>

                    <th className="w-[24%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Email Address
                    </th>

                    <th className="w-[14%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Role
                    </th>

                    <th className="w-[14%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Join Date
                    </th>

                    <th className="w-[14%] px-3 text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Status
                    </th>

                    <th className="w-[18%] px-3 text-right text-[12px] font-medium uppercase tracking-wide text-[#777780]">
                      Actions
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                  {!loading &&
                    filteredUsers.map((user) => {
                      const isSelf = user.id === currentUserId;
                      const isBusy = busyId === user.id;

                      return (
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
                                {user.avatar && (
                                  <AvatarImage
                                    src={user.avatar}
                                    alt={user.name}
                                  />
                                )}

                                <AvatarFallback className="bg-[#333338] text-[12px] text-white">
                                  {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>

                              <span className="whitespace-nowrap text-[14px] font-medium text-[#e4e4e7]">
                                {user.name}
                              </span>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-3">
                            <span className="whitespace-nowrap text-[14px] text-[#a1a1aa]">
                              {user.email}
                            </span>
                          </td>

                          {/* Role */}
                          <td className="px-3">
                            {user.role === "Recruiter" ? (
                              <Badge className="gap-1 rounded-full border border-[#454080] bg-[#29264b] px-2 py-0.5 text-[13px] font-normal text-[#a5a0ff] hover:bg-[#29264b]">
                                <BriefcaseBusiness className="h-[10px] w-[10px]" />
                                Recruiter
                              </Badge>
                            ) : user.role === "Admin" ? (
                              <Badge className="gap-1 rounded-full border border-[#6b4a08] bg-[#302208] px-2 py-0.5 text-[13px] font-normal text-[#f3ad19] hover:bg-[#302208]">
                                <UserRound className="h-[10px] w-[10px]" />
                                Admin
                              </Badge>
                            ) : (
                              <Badge className="gap-1 rounded-full border border-[#35353a] bg-[#29292e] px-2 py-0.5 text-[13px] font-normal text-[#c4c4ca] hover:bg-[#29292e]">
                                <UserRound className="h-[10px] w-[10px]" />
                                Seeker
                              </Badge>
                            )}
                          </td>

                          {/* Join Date */}
                          <td className="px-3">
                            <span className="whitespace-nowrap text-[13px] text-[#a1a1aa]">
                              {user.joinDate}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-3">
                            {user.status === "Active" ? (
                              <Badge className="gap-1.5 rounded-full border border-[#145c39] bg-[#102b20] px-2 py-0.5 text-[13px] font-normal text-emerald-400 hover:bg-[#102b20]">
                                <span className="h-[5px] w-[5px] rounded-full bg-emerald-400" />
                                Active
                              </Badge>
                            ) : (
                              <Badge className="gap-1.5 rounded-full border border-[#79272c] bg-[#32191c] px-2 py-0.5 text-[13px] font-normal text-red-400 hover:bg-[#32191c]">
                                <span className="h-[5px] w-[5px] rounded-full bg-red-400" />
                                Suspended
                              </Badge>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-3">
                            <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 whitespace-nowrap">

                              <button
                                onClick={() => changeRole(user)}
                                disabled={isBusy || isSelf}
                                title={
                                  isSelf
                                    ? "You cannot change your own role"
                                    : undefined
                                }
                                className="text-[13px] text-[#a1a1aa] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Make{" "}
                                {user.role === "Seeker" ? "Recruiter" : "Seeker"}
                              </button>

                              <button
                                onClick={() => changeStatus(user)}
                                disabled={isBusy || isSelf}
                                title={
                                  isSelf
                                    ? "You cannot suspend your own account"
                                    : undefined
                                }
                                className={`text-[13px] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 ${
                                  user.status === "Active"
                                    ? "text-red-500"
                                    : "text-emerald-400"
                                }`}
                              >
                                {isBusy
                                  ? "Working…"
                                  : user.status === "Active"
                                    ? "Suspend"
                                    : "Activate"}
                              </button>

                              {user.status === "Suspended" && (
                                <button
                                  onClick={() => deleteUser(user)}
                                  disabled={isBusy || isSelf}
                                  title={
                                    isSelf
                                      ? "You cannot delete your own account"
                                      : undefined
                                  }
                                  className="text-[13px] text-[#a1a1aa] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {/* Loading / Empty State */}
                  {(loading || filteredUsers.length === 0) && (
                    <tr>
                      <td
                        colSpan={6}
                        className="h-24 text-center text-[15px] text-[#85858f]"
                      >
                        {loading
                          ? "Loading users…"
                          : "No users found."}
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