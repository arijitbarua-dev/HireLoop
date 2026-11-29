
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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
import { Textarea } from "@/components/ui/textarea";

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

import { toast } from "@/components/ui/toast";
import { getJobs, createJob, deleteJob } from "@/lib/actions/jobs";


type JobStatus = "Active" | "Closed";

type Job = {
  id: string;
  title: string;
  ref: string;
  company: string;
  initials: string;
  category: string;
  categoryValue: string;
  type: string;
  date: string;
  status: JobStatus;
  applicants: number;
};

// Job documents store category codes; show human-readable labels.
const CATEGORY_LABELS: Record<string, string> = {
  "engineering-tech": "Engineering & Tech",
  "design-creative": "Design & Creative",
  "marketing-sales": "Marketing & Sales",
  "finance-legal": "Finance & Legal",
  "operations-hr": "Operations & HR",
  "customer-support": "Customer Support",
};

type ApiJob = {
  _id: string;
  jobTitle?: string;
  companyName?: string;
  jobCategory?: string;
  jobType?: string;
  status?: string;
  applicants?: number;
  postedAt?: string;
};

const toJob = (record: ApiJob): Job => {
  const company = record.companyName || "Unknown";
  const categoryValue = String(record.jobCategory || "");
  const posted = record.postedAt ? new Date(record.postedAt) : null;
  const statusValue = String(record.status || "Active").toLowerCase();

  return {
    id: String(record._id),
    title: record.jobTitle || "Untitled job",
    ref: `HL-${String(record._id).slice(-5).toUpperCase()}`,
    company,
    initials: company.charAt(0).toUpperCase(),
    category:
      CATEGORY_LABELS[categoryValue] || categoryValue || "Uncategorized",
    categoryValue,
    type: record.jobType || "Full-time",
    date:
      posted && !Number.isNaN(posted.getTime())
        ? posted.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "—",
    status:
      statusValue === "closed" || statusValue === "expired"
        ? "Closed"
        : "Active",
    applicants: Number(record.applicants) || 0,
  };
};

const defaultDeadline = () => {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().slice(0, 10);
};


export default function ManageJobsPage() {
  // Jobs state (loaded from the database)
  const [jobs, setJobs] = useState<Job[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters
  const [tab, setTab] = useState<"Active" | "Closed">("Active");

  const [statusFilter, setStatusFilter] = useState("all");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [search, setSearch] = useState("");

  // Dialog states
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const [createOpen, setCreateOpen] = useState(false);

  const [creating, setCreating] = useState(false);

  // New job form
  const [newTitle, setNewTitle] = useState("");

  const [newCompany, setNewCompany] = useState("");

  const [newCategory, setNewCategory] = useState("engineering-tech");

  const [newType, setNewType] = useState("Full-time");

  const [newLocation, setNewLocation] = useState("");

  // Set when the dialog opens — `new Date()` must not run during
  // prerender (Next.js unstable value error).
  const [newDeadline, setNewDeadline] = useState("");

  const [newResponsibilities, setNewResponsibilities] = useState("");

  const [newQualifications, setNewQualifications] = useState("");

  // ============================================
  // LOAD JOBS
  // ============================================

  const applyJobsResult = useCallback(
    (result: Awaited<ReturnType<typeof getJobs>>) => {
      if (!result.success) {
        setLoadError(result.error || "Failed to load jobs.");
        setLoading(false);
        return;
      }

      const records = Array.isArray(result.data)
        ? (result.data as ApiJob[])
        : [];

      setLoadError(null);
      setJobs(records.map(toJob));
      setLoading(false);
    },
    []
  );

  const loadJobs = useCallback(() => {
    getJobs("").then(applyJobsResult);
  }, [applyJobsResult]);

  useEffect(() => {
    let cancelled = false;

    getJobs("").then((result) => {
      if (!cancelled) applyJobsResult(result);
    });

    return () => {
      cancelled = true;
    };
  }, [applyJobsResult]);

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
        job.categoryValue === categoryFilter;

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

  const activeCount = jobs.filter(
    (job) => job.status === "Active"
  ).length;

  const closedCount = jobs.length - activeCount;

  const totalApplicants = jobs.reduce(
    (sum, job) => sum + job.applicants,
    0
  );

  // ============================================
  // CREATE JOB (persists to the database)
  // ============================================

  async function submitCreateJob() {
    if (
      !newTitle.trim() ||
      !newCompany.trim() ||
      !newLocation.trim() ||
      !newResponsibilities.trim() ||
      !newQualifications.trim() ||
      !newDeadline
    ) {
      toast.add({
        type: "warning",
        title: "Missing fields",
        description: "Please fill in every field before creating the job.",
      });
      return;
    }

    setCreating(true);

    const result = await createJob({
      jobTitle: newTitle.trim(),
      companyName: newCompany.trim(),
      jobCategory: newCategory,
      jobType: newType,
      remoteAllowed: false,
      jobLocation: newLocation.trim(),
      deadline: newDeadline,
      minSalary: "",
      maxSalary: "",
      frequency: null,
      responsibilities: newResponsibilities.trim(),
      qualifications: newQualifications.trim(),
    });

    setCreating(false);

    if (!result.success) {
      toast.add({
        type: "error",
        title: "Failed to create job",
        description: result.error || "Please try again.",
      });
      return;
    }

    toast.add({
      type: "success",
      title: "Job created",
      description: `${newTitle.trim()} has been published.`,
    });

    setNewTitle("");
    setNewCompany("");
    setNewCategory("engineering-tech");
    setNewType("Full-time");
    setNewLocation("");
    setNewDeadline(defaultDeadline());
    setNewResponsibilities("");
    setNewQualifications("");
    setCreateOpen(false);
    setTab("Active");
    setStatusFilter("all");
    setCategoryFilter("all");

    loadJobs();
  }

  // ============================================
  // DELETE JOB (removes it from the database)
  // ============================================

  async function removeJob(job: Job) {
    const result = await deleteJob(job.id);

    if (!result.success) {
      toast.add({
        type: "error",
        title: "Failed to delete job",
        description: result.error || "Please try again.",
      });
      return;
    }

    toast.add({
      type: "success",
      title: "Job deleted",
      description: `${job.title} has been removed.`,
    });

    setJobs((current) =>
      current.filter((item) => item.id !== job.id)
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
              placeholder="Search jobs, companies, or IDs..."
              className="h-[30px] rounded-md border-[#29292f] bg-[#101014] pl-8 text-[14px] text-[#e7e7ea] placeholder:text-[#777780] focus-visible:ring-1 focus-visible:ring-[#55555f]"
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

            <button className="flex items-center gap-2 text-[14px] text-[#e2e2e6] hover:text-white">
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
              <h1 className="text-[21px] font-semibold leading-6 tracking-[-0.035em] text-[#ededf0]">
                Manage Jobs
              </h1>

              <p className="mt-0.5 text-[14px] text-[#96969f]">
                Oversee all active listings and historical job posts across the platform.
              </p>
            </div>

            <Button
              onClick={() => {
                setNewDeadline(defaultDeadline());
                setCreateOpen(true);
              }}
              className="h-[27px] shrink-0 rounded-md bg-[#f4f4f5] px-3 text-[14px] font-medium text-[#101014] hover:bg-white"
            >
              <Plus className="mr-1 h-4 w-4" />
              Create Job
            </Button>

          </div>

          {loadError && (
            <p className="mt-4 rounded-lg border border-[#79272c] bg-[#32191c] px-4 py-2 text-[15px] text-red-400">
              {loadError}
            </p>
          )}

          {/* ================================== */}
          {/* FILTERS */}
          {/* ================================== */}

          <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-3">

            {/* Status Filter */}
            <div className="w-[210px] max-w-full space-y-1.5">

              <Label className="text-[13px] font-normal text-[#a0a0a8]">
                Status
              </Label>

              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-[31px] border-[#29292f] bg-[#101014] px-4 text-[14px] text-[#e5e5e9] focus:ring-1 focus:ring-[#55555f]">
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

              <Label className="text-[13px] font-normal text-[#a0a0a8]">
                Category
              </Label>

              <Select
                value={categoryFilter}
                onValueChange={(value) =>
                  setCategoryFilter(value ?? "all")
                }
              >

                <SelectTrigger className="h-[31px] border-[#29292f] bg-[#101014] px-4 text-[14px] text-[#e5e5e9] focus:ring-1 focus:ring-[#55555f]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>

                <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                  <SelectItem value="all">
                    All Categories
                  </SelectItem>

                  {Object.entries(CATEGORY_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    )
                  )}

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
                  className="h-[27px] rounded-md px-3 text-[13px] text-[#a5a5ae] data-[state=active]:border data-[state=active]:border-[#303036] data-[state=active]:bg-[#1d1d22] data-[state=active]:text-[#e7e7eb]"
                >
                  Active ({loading ? "…" : activeCount})
                </TabsTrigger>

                <TabsTrigger
                  value="Closed"
                  className="h-[27px] rounded-md px-3 text-[13px] text-[#a5a5ae] data-[state=active]:border data-[state=active]:border-[#303036] data-[state=active]:bg-[#1d1d22] data-[state=active]:text-[#e7e7eb]"
                >
                  Closed ({loading ? "…" : closedCount})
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
                        className="h-[35px] px-3 text-[12px] font-medium tracking-[0.06em] text-[#777781]"
                      >
                        {heading}
                      </TableHead>

                    ))}

                  </TableRow>

                </TableHeader>

                <TableBody>

                  {!loading &&
                    visibleJobs.map((job) => (

                    <TableRow
                      key={job.id}
                      className="h-[50px] border-b border-[#26262b] text-[14px] hover:bg-[#19191e]"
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

                        <div className="mt-0.5 text-[12px] text-[#777781]">
                          Ref: {job.ref}
                        </div>

                      </TableCell>

                      {/* Company */}
                      <TableCell className="px-3 py-1">

                        <div className="flex items-center gap-2.5 whitespace-nowrap">

                          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] bg-[#222228] text-[13px] text-[#d5d5da]">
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

                        <span className="rounded-full border border-[#29292f] bg-[#1b1b20] px-2.5 py-[3px] text-[12px] text-[#c6c6cd]">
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

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#075c36] bg-[#06291c] px-2 py-[3px] text-[12px] font-medium text-[#17d978]">

                            <span className="h-[5px] w-[5px] rounded-full bg-[#17d978]" />

                            Active

                          </span>

                        ) : (

                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38383f] bg-[#29292e] px-2 py-[3px] text-[12px] font-medium text-[#b7b7bf]">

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
                            onClick={() => removeJob(job)}
                            className="transition hover:text-red-400"
                          >
                            <Trash2 className="h-[14px] w-[14px]" />
                          </button>

                        </div>

                      </TableCell>

                    </TableRow>

                  ))}

                  {/* Loading / Empty State */}
                  {(loading || visibleJobs.length === 0) && (

                    <TableRow>

                      <TableCell
                        colSpan={7}
                        className="h-24 text-center text-xs text-[#85858e]"
                      >
                        {loading
                          ? "Loading jobs…"
                          : "No jobs match your filters."}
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

            {/* Active Listings */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[13px] text-[#a5a5ae]">

                <TrendingUp className="h-[17px] w-[17px] text-[#c3c3ca]" />

                Active Listings

              </div>

              <div className="mt-4 text-[24px] font-semibold tracking-[-0.04em] text-[#e9e9ed]">
                {loading ? "—" : activeCount.toLocaleString()}
              </div>

              <div className="mt-1 text-[13px] text-[#12d878]">
                Live on the platform
              </div>

            </div>

            {/* Closed Listings */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[13px] text-[#a5a5ae]">

                <Timer className="h-[18px] w-[18px] text-[#c3c3ca]" />

                Closed Listings

              </div>

              <div className="mt-4 text-[22px] font-semibold tracking-[-0.035em] text-[#e9e9ed]">
                {loading ? "—" : closedCount.toLocaleString()}
              </div>

              <div className="mt-1 text-[13px] text-[#9999a2]">
                Historical job posts
              </div>

            </div>

            {/* Total Applications */}
            <div className="min-h-[125px] rounded-[11px] border border-[#29292e] bg-[#131317] px-5 py-4">

              <div className="flex items-center gap-2 text-[13px] text-[#a5a5ae]">

                <Mail className="h-[17px] w-[17px] text-[#c3c3ca]" />

                Total Applications

              </div>

              <div className="mt-4 text-[24px] font-semibold tracking-[-0.04em] text-[#e9e9ed]">
                {loading ? "—" : totalApplicants.toLocaleString()}
              </div>

              <div className="mt-1 text-[13px] text-[#f0a000]">
                Across all listings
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

        <DialogContent className="max-h-[85vh] overflow-y-auto border-[#303036] bg-[#151519] text-[#ededf0] sm:max-w-[480px]">

          <DialogHeader>

            <DialogTitle className="text-base">
              Create a job listing
            </DialogTitle>

            <DialogDescription className="text-xs text-[#9999a2]">
              Add a new listing to the platform&apos;s active jobs.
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

            {/* Category & Type */}
            <div className="grid grid-cols-2 gap-3">

              <div className="space-y-2">

                <Label className="text-xs text-[#c7c7ce]">
                  Category
                </Label>

                <Select
                  value={newCategory}
                  onValueChange={(value) =>
                    setNewCategory(value ?? "engineering-tech")
                  }
                >

                  <SelectTrigger className="border-[#303036] bg-[#101014] text-sm">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>

                  <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                    {Object.entries(CATEGORY_LABELS).map(
                      ([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      )
                    )}

                  </SelectContent>

                </Select>

              </div>

              <div className="space-y-2">

                <Label className="text-xs text-[#c7c7ce]">
                  Job type
                </Label>

                <Select
                  value={newType}
                  onValueChange={(value) =>
                    setNewType(value ?? "Full-time")
                  }
                >

                  <SelectTrigger className="border-[#303036] bg-[#101014] text-sm">
                    <SelectValue placeholder="Job type" />
                  </SelectTrigger>

                  <SelectContent className="border-[#303036] bg-[#17171b] text-[#e5e5e9]">

                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Internship">Internship</SelectItem>

                  </SelectContent>

                </Select>

              </div>

            </div>

            {/* Location & Deadline */}
            <div className="grid grid-cols-2 gap-3">

              <div className="space-y-2">

                <Label className="text-xs text-[#c7c7ce]">
                  Location
                </Label>

                <Input
                  value={newLocation}
                  onChange={(e) =>
                    setNewLocation(e.target.value)
                  }
                  placeholder="e.g. Dhaka / Remote"
                  className="border-[#303036] bg-[#101014] text-sm"
                />

              </div>

              <div className="space-y-2">

                <Label className="text-xs text-[#c7c7ce]">
                  Deadline
                </Label>

                <Input
                  type="date"
                  value={newDeadline}
                  onChange={(e) =>
                    setNewDeadline(e.target.value)
                  }
                  className="border-[#303036] bg-[#101014] text-sm"
                />

              </div>

            </div>

            {/* Responsibilities */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Responsibilities
              </Label>

              <Textarea
                value={newResponsibilities}
                onChange={(e) =>
                  setNewResponsibilities(e.target.value)
                }
                placeholder="One responsibility per line"
                rows={3}
                className="border-[#303036] bg-[#101014] text-sm"
              />

            </div>

            {/* Qualifications */}
            <div className="space-y-2">

              <Label className="text-xs text-[#c7c7ce]">
                Qualifications
              </Label>

              <Textarea
                value={newQualifications}
                onChange={(e) =>
                  setNewQualifications(e.target.value)
                }
                placeholder="One qualification per line"
                rows={3}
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
              onClick={submitCreateJob}
              disabled={
                creating ||
                !newTitle.trim() ||
                !newCompany.trim()
              }
              className="bg-white text-xs text-black hover:bg-[#e5e5e5]"
            >
              {creating ? "Creating…" : "Create Job"}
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

              <div>
                <p className="text-[#85858e]">Applicants</p>
                <p className="mt-1">{selectedJob.applicants}</p>
              </div>

            </div>

          )}

        </DialogContent>

      </Dialog>

    </main>
  );
}