
"use client";

import { useMemo, useState } from "react";

import {
  Bell,
  CircleHelp,
  ChevronDown,
  Plus,
  Search,
  Eye,
  Trash2,
  TrendingUp,
  Timer,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";


type JobStatus = "Active" | "Closed";

type Job = {
  id: number;
  title: string;
  ref: string;
  company: string;
  initials: string;
  category: string;
  type: string;
  date: string;
  status: JobStatus;
};


const initialJobs: Job[] = [
  {
    id: 1,
    title: "Senior Product Designer",
    ref: "HL-90210",
    company: "Nexus Lab",
    initials: "N",
    category: "Design",
    type: "Full-time",
    date: "Oct 24, 2023",
    status: "Active",
  },
  {
    id: 2,
    title: "Full-stack Engineer",
    ref: "HL-88231",
    company: "Quantum",
    initials: "Q",
    category: "Engineering",
    type: "Contract",
    date: "Oct 22, 2023",
    status: "Active",
  },
  {
    id: 3,
    title: "Marketing Director",
    ref: "HL-11022",
    company: "Vanguard",
    initials: "V",
    category: "Marketing",
    type: "Full-time",
    date: "Oct 15, 2023",
    status: "Closed",
  },
  {
    id: 4,
    title: "Backend Architect",
    ref: "HL-99032",
    company: "CloudScale",
    initials: "C",
    category: "Engineering",
    type: "Remote",
    date: "Oct 20, 2023",
    status: "Active",
  },
  {
    id: 5,
    title: "UX Research Lead",
    ref: "HL-44112",
    company: "Humanize",
    initials: "H",
    category: "Design",
    type: "Hybrid",
    date: "Oct 19, 2023",
    status: "Active",
  },
];


export default function ManageJobsPage() {
  // Jobs state
  const [jobs, setJobs] = useState<Job[]>(initialJobs);

  // Filters
  const [tab, setTab] = useState<"Active" | "Closed">("Active");

  const [statusFilter, setStatusFilter] = useState("all");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [search, setSearch] = useState("");

  // Dialog states
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const [createOpen, setCreateOpen] = useState(false);

  // New job form
  const [newTitle, setNewTitle] = useState("");

  const [newCompany, setNewCompany] = useState("");

  // ============================================
  // FILTER JOBS
  // ============================================

  const visibleJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesTab = job.status === tab;

      const matchesStatus =
        statusFilter === "all" ||
        job.status.toLowerCase() === statusFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        job.category === categoryFilter;

      const term = search.toLowerCase();

      const matchesSearch =
        !term ||
        [
          job.title,
          job.company,
          job.ref,
          job.category,
        ].some((value) =>
          value.toLowerCase().includes(term)
        );

      return (
        matchesTab &&
        matchesStatus &&
        matchesCategory &&
        matchesSearch
      );
    });
  }, [
    jobs,
    tab,
    statusFilter,
    categoryFilter,
    search,
  ]);

  // ============================================
  // JOB COUNTS
  // ============================================

  const activeCount =
    jobs.filter((job) => job.status === "Active").length + 124;

  const closedCount =
    jobs.filter((job) => job.status === "Closed").length + 44;

  // ============================================
  // CREATE JOB
  // ============================================

  function createJob() {
    if (!newTitle.trim() || !newCompany.trim()) {
      return;
    }

    const newJob: Job = {
      id: Date.now(),
      title: newTitle.trim(),
      ref: `HL-${Math.floor(
        10000 + Math.random() * 89999
      )}`,
      company: newCompany.trim(),
      initials: newCompany.trim().charAt(0).toUpperCase(),
      category: "Engineering",
      type: "Full-time",
      date: "Nov 29, 2026",
      status: "Active",
    };

    setJobs((current) => [
      newJob,
      ...current,
    ]);

    setTab("Active");

    setStatusFilter("all");

    setCategoryFilter("all");

    setNewTitle("");

    setNewCompany("");

    setCreateOpen(false);
  }

  // ============================================
  // DELETE JOB
  // ============================================

  function removeJob(id: number) {
    setJobs((current) =>
      current.filter((job) => job.id !== id)
    );
  }

  // ============================================
  // UI
  // ============================================

  return (
    <main className="min-h-screen bg-[#09090b] p-3 text-[#e7e7ea] sm:p-4">

      <div className="mx-auto min-h-[calc(100vh-24px)] max-w-[1440px] overflow-hidden rounded-xl border border-[#27272b] bg-[#0d0d10] shadow-[0_0_0_1px_rgba(255,255,255,0.015)]">

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <header className="flex h-[45px] items-center justify-between border-b border-[#242428] px-5 sm:px-6">

          {/* Search */}
          <div className="relative w-[258px] max-w-[55vw]">

            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b8b8c0]" />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions, users, or IDs..."
              className="h-[30px] rounded-md border-[#29292f] bg-[#101014] pl-8 text-[11px] text-[#e7e7ea] placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#55555f]"
            />

          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-5 text-[#c8c8ce]">

            <button
              aria-label="Notifications"
              className="transition hover:text-white"
            >
              <Bell className="h-[17px] w-[17px]" />
            </button>

            <button
              aria-label="Help"
              className="transition hover:text-white"
            >
              <CircleHelp className="h-[17px] w-[17px]" />
            </button>

            <div className="h-6 w-px bg-[#303036]" />

            <button className="flex items-center gap-2 text-[11px] text-[#e2e2e6] hover:text-white">
              Admin View
              <ChevronDown className="h-3 w-3" />
            </button>

          </div>

        </header>

        {/* ================================== */}
        {/* MAIN CONTENT */}
        {/* ================================== */}

        <section className="px-5 pb-10 pt-5 sm:px-6">

          {/* Page Title */}
          <div className="flex items-start justify-between gap-4">

            <div>
              <h1 className="text-[18px] font-semibold leading-6 tracking-[-0.035em] text-[#ededf0]">
                Manage Jobs
              </h1>

              <p className="mt-0.5 text-[11px] text-[#96969f]">
                Oversee all active listings and historical job posts across the platform.
              </p>
            </div>

            <Button
              onClick={() => setCreateOpen(true)}
              className="h-[27px] shrink-0 rounded-md bg-[#f4f4f5] px-3 text-[11px] font-medium text-[#101014] hover:bg-white"
            >
              <Plus className="mr-1 h-4 w-4" />
              Create Job
            </Button>

          </div>

          {/* ================================== */}
          {/* FILTERS */}
          {/* ================================== */}

          <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-3">

            {/* Status Filter */}
            <div className="w-[210px] max-w-full space-y-1.5">

              <Label className="text-[10px] font-normal text-[#a0a0a8]">
                Status
              </Label>

              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-[31px] border-[#29292f] bg-[#101014] px-4 text-[11px] text-[#e5e5e9] focus:ring-1 focus:ring-[#55555f]">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>

                <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                  <SelectItem value="all">
                    All Statuses
                  </SelectItem>

                  <SelectItem value="active">
                    Active
                  </SelectItem>

                  <SelectItem value="closed">
                    Closed
                  </SelectItem>

                </SelectContent>

              </Select>

            </div>

            {/* Category Filter */}
            <div className="w-[210px] max-w-full space-y-1.5">

              <Label className="text-[10px] font-normal text-[#a0a0a8]">
                Category
              </Label>

              <Select
                value={categoryFilter}
                onValueChange={(value) =>
                  setCategoryFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-[31px] border-[#29292f] bg-[#101014] px-4 text-[11px] text-[#e5e5e9] focus:ring-1 focus:ring-[#55555f]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>

                <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                  <SelectItem value="all">
                    All Categories
                  </SelectItem>

                  <SelectItem value="Design">
                    Design
                  </SelectItem>

                  <SelectItem value="Engineering">
                    Engineering
                  </SelectItem>

                  <SelectItem value="Marketing">
                    Marketing
                  </SelectItem>

                </SelectContent>

              </Select>

            </div>

            {/* Active / Closed Tabs */}
            <Tabs
              value={tab}
              onValueChange={(value) =>
                setTab(value as "Active" | "Closed")
              }
              className="pb-0"
            >

              <TabsList className="h-[35px] rounded-lg border border-[#29292f] bg-[#17171b] p-[3px]">

                <TabsTrigger
                  value="Active"
                  className="h-[27px] rounded-md px-3 text-[10px] text-[#a5a5ae] data-[state=active]:border data-[state=active]:border-[#303036] data-[state=active]:bg-[#1d1d22] data-[state=active]:text-[#e7e7eb]"
                >
                  Active ({activeCount})
                </TabsTrigger>

                <TabsTrigger
                  value="Closed"
                  className="h-[27px] rounded-md px-3 text-[10px] text-[#a5a5ae] data-[state=active]:border data-[state=active]:border-[#303036] data-[state=active]:bg-[#1d1d22] data-[state=active]:text-[#e7e7eb]"
                >
                  Closed ({closedCount})
                </TabsTrigger>

              </TabsList>

            </Tabs>

          </div>

          {/* ================================== */}
          {/* JOBS TABLE */}
          {/* ================================== */}

          <div className="mt-[18px] overflow-hidden rounded-[11px] border border-[#29292e] bg-[#121216]">

            <div className="overflow-x-auto">

              <Table className="min-w-[790px]">

                <TableHeader>

                  <TableRow className="h-[35px] border-b border-[#29292e] bg-[#1a1a1f] hover:bg-[#1a1a1f]">

                    {[
                      "TITLE",
                      "COMPANY",
                      "CATEGORY",
                      "TYPE",
                      "DATE POSTED",
                      "STATUS",
                      "ACTIONS",
                    ].map((heading) => (

                      <TableHead
                        key={heading}
                        className="h-[35px] px-3 text-[9px] font-medium tracking-[0.06em] text-[#777781]"
                      >
                        {heading}
                      </TableHead>

                    ))}

                  </TableRow>

                </TableHeader>

                <TableBody>

                  {visibleJobs.map((job) => (

                    <TableRow
                      key={job.id}
                      className="h-[50px] border-b border-[#26262b] text-[11px] hover:bg-[#19191e]"
                    >

                      {/* Title */}
                      <TableCell className="px-3 py-1">

                        <div
                          className={`font-medium ${
                            job.status === "Closed"
                              ? "text-[#a0a0a8]"
                              : "text-[#e6e6ea]"
                          }`}
                        >
                          {job.title}
                        </div>

                        <div className="mt-0.5 text-[9px] text-[#777781]">
                          Ref: {job.ref}
                        </div>

                      </TableCell>

                      {/* Company */}
                      <TableCell className="px-3 py-1">

                        <div className="flex items-center gap-2.5 whitespace-nowrap">

                          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] bg-[#222228] text-[10px] text-[#d5d5da]">
                            {job.initials}
                          </span>

                          <span
                            className={
                              job.status === "Closed"
                                ? "text-[#9999a1]"
                                : "text-[#dedee3]"
                            }
                          >
                            {job.company}
                          </span>

                        </div>

                      </TableCell>

                      {/* Category */}
                      <TableCell className="px-3 py-1">

                        <span className="rounded-full border border-[#29292f] bg-[#1b1b20] px-2.5 py-[3px] text-[9px] text-[#c6c6cd]">
                          {job.category}
                        </span>

                      </TableCell>

                      {/* Type */}
                      <TableCell className="px-3 py-1 text-[#a1a1aa]">
                        {job.type}
                      </TableCell>

                      {/* Date */}
                      <TableCell className="whitespace-nowrap px-3 py-1 text-[#a1a1aa]">
                        {job.date}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="px-3 py-1">

                        {job.status === "Active" ? (

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#075c36] bg-[#06291c] px-2 py-[3px] text-[9px] font-medium text-[#17d978]">

                            <span className="h-[5px] w-[5px] rounded-full bg-[#17d978]" />

                            Active

                          </span>

                        ) : (

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38383f] bg-[#29292e] px-2 py-[3px] text-[9px] font-medium text-[#b7b7bf]">

                            <span className="h-[5px] w-[5px] rounded-full bg-[#a6a6ae]" />

                            Closed

                          </span>

                        )}

                      </TableCell>

                      {/* Actions */}
                      <TableCell className="px-3 py-1">

                        <div className="flex items-center gap-5 text-[#bcbcc4]">

                          <button
                            aria-label={`View ${job.title}`}
                            onClick={() => setSelectedJob(job)}
                            className="transition hover:text-white"
                          >
                            <Eye className="h-[15px] w-[15px]" />
                          </button>

                          <button
                            aria-label={`Delete ${job.title}`}
                            onClick={() => removeJob(job.id)}
                            className="transition hover:text-red-400"
                          >
                            <Trash2 className="h-[14px] w-[14px]" />
                          </button>

                        </div>

                      </TableCell>

                    </TableRow>

                  ))}

                  {/* Empty State */}
                  {visibleJobs.length === 0 && (

                    <TableRow>

                      <TableCell
                        colSpan={7}
                        className="h-24 text-center text-xs text-[#85858e]"
                      >
                        No jobs match your filters.
                      </TableCell>

                    </TableRow>

                  )}

                </TableBody>

              </Table>

            </div>

          </div>

          {/* ================================== */}
          {/* ANALYTICS CARDS */}
          {/* ================================== */}

          <div className="mt-[38px] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* Engagement Rate */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[10px] text-[#a5a5ae]">

                <TrendingUp className="h-[17px] w-[17px] text-[#c3c3ca]" />

                Engagement Rate

              </div>

              <div className="mt-4 text-[21px] font-semibold tracking-[-0.04em] text-[#e9e9ed]">
                82.4%
              </div>

              <div className="mt-1 text-[10px] text-[#12d878]">
                +5.2% from last month
              </div>

            </div>

            {/* Average Time to Fill */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[10px] text-[#a5a5ae]">

                <Timer className="h-[18px] w-[18px] text-[#c3c3ca]" />

                Avg. Time to Fill

              </div>

              <div className="mt-4 text-[19px] font-semibold tracking-[-0.035em] text-[#e9e9ed]">
                14 Days
              </div>

              <div className="mt-1 text-[10px] text-[#9999a2]">
                Stable performance
              </div>

            </div>

            {/* Total Applications */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[10px] text-[#a5a5ae]">

                <Mail className="h-[17px] w-[17px] text-[#c3c3ca]" />

                Total Applications

              </div>

              <div className="mt-4 text-[21px] font-semibold tracking-[-0.04em] text-[#e9e9ed]">
                12,840
              </div>

              <div className="mt-1 text-[10px] text-[#f0a000]">
                -2.1% across tech sectors
              </div>

            </div>

          </div>

        </section>

      </div>

      {/* ================================== */}
      {/* CREATE JOB DIALOG */}
      {/* ================================== */}

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      >

        <DialogContent className="border-[#303036] bg-[#151519] text-[#ededf0] sm:max-w-[420px]">

          <DialogHeader>

            <DialogTitle className="text-base">
              Create a job listing
            </DialogTitle>

            <DialogDescription className="text-xs text-[#9999a2]">
              Add a new listing to your active jobs.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-4 py-2">

            {/* Job Title */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Job title
              </Label>

              <Input
                value={newTitle}
                onChange={(e) =>
                  setNewTitle(e.target.value)
                }
                placeholder="e.g. Frontend Engineer"
                className="border-[#303036] bg-[#101014] text-sm"
              />

            </div>

            {/* Company */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Company
              </Label>

              <Input
                value={newCompany}
                onChange={(e) =>
                  setNewCompany(e.target.value)
                }
                placeholder="Company name"
                className="border-[#303036] bg-[#101014] text-sm"
              />

            </div>

          </div>

          <DialogFooter>

            <Button
              variant="ghost"
              onClick={() => setCreateOpen(false)}
              className="text-xs text-[#c7c7ce] hover:bg-[#25252b] hover:text-white"
            >
              Cancel
            </Button>

            <Button
              onClick={createJob}
              disabled={
                !newTitle.trim() ||
                !newCompany.trim()
              }
              className="bg-white text-xs text-black hover:bg-[#e5e5e5]"
            >
              Create Job
            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

      {/* ================================== */}
      {/* VIEW JOB DIALOG */}
      {/* ================================== */}

      <Dialog
        open={!!selectedJob}
        onOpenChange={(open) =>
          !open && setSelectedJob(null)
        }
      >

        <DialogContent className="border-[#303036] bg-[#151519] text-[#ededf0] sm:max-w-[420px]">

          <DialogHeader>

            <DialogTitle className="text-base">
              {selectedJob?.title}
            </DialogTitle>

            <DialogDescription className="text-xs text-[#9999a2]">
              Job listing details
            </DialogDescription>

          </DialogHeader>

          {selectedJob && (

            <div className="grid grid-cols-2 gap-4 text-xs">

              <div>
                <p className="text-[#85858e]">Reference</p>
                <p className="mt-1">{selectedJob.ref}</p>
              </div>

              <div>
                <p className="text-[#85858e]">Company</p>
                <p className="mt-1">{selectedJob.company}</p>
              </div>

              <div>
                <p className="text-[#85858e]">Category</p>
                <p className="mt-1">{selectedJob.category}</p>
              </div>

              <div>
                <p className="text-[#85858e]">Type</p>
                <p className="mt-1">{selectedJob.type}</p>
              </div>

              <div>
                <p className="text-[#85858e]">Date posted</p>
                <p className="mt-1">{selectedJob.date}</p>
              </div>

              <div>
                <p className="text-[#85858e]">Status</p>
                <p className="mt-1">{selectedJob.status}</p>
              </div>

            </div>

          )}

        </DialogContent>

      </Dialog>

    </main>
  );
}