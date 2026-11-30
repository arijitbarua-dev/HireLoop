"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import {
    updateApplicationStatus,
    type JobApplicationItem,
} from "@/lib/actions/applications";
import {
    APPLICATION_STATUSES,
    type ApplicationStatus,
} from "@/lib/actions/statuses";

const statusStyles: Record<string, string> = {
    Pending: "border-[#3f3f46] bg-[#27272a]/60 text-[#a1a1aa]",
    Review: "border-[#8a5b10] bg-[#422d0b]/60 text-[#fbbf24]",
    Shortlisted: "border-[#315d91] bg-[#152b43]/60 text-[#60a5fa]",
    Interviewing: "border-[#5141a1] bg-[#292052]/50 text-[#a99aff]",
    Offered: "border-[#1f6b45] bg-[#12271c]/60 text-[#4ade80]",
    Rejected: "border-[#872e2e] bg-[#421b1b]/60 text-[#f87171]",
};

function formatAppliedDate(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
}

function getInitials(name: string | null, email: string | null): string {
    const source = name?.trim() || email?.trim() || "AP";
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
}

export default function JobApplicationsTable({
    initialApplications,
    recruiterId,
    recruiterEmail,
    showJobColumn = false,
}: {
    initialApplications: JobApplicationItem[];
    recruiterId?: string;
    recruiterEmail?: string;
    showJobColumn?: boolean;
}) {
    const [applications, setApplications] =
        useState<JobApplicationItem[]>(initialApplications);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const handleStatusChange = async (
        applicationId: string,
        nextStatus: ApplicationStatus
    ) => {
        const previous = applications.find((a) => a._id === applicationId)?.status;
        if (!previous || previous === nextStatus) return;

        setUpdatingId(applicationId);
        setApplications((prev) =>
            prev.map((item) =>
                item._id === applicationId ? { ...item, status: nextStatus } : item
            )
        );

        const res = await updateApplicationStatus(
            applicationId,
            nextStatus,
            recruiterId,
            recruiterEmail
        );

        setUpdatingId(null);

        if (!res.success) {
            setApplications((prev) =>
                prev.map((item) =>
                    item._id === applicationId ? { ...item, status: previous } : item
                )
            );
            toast.add({
                type: "error",
                title: "Status update failed",
                description: res.error || "Could not update applicant status.",
            });
            return;
        }

        toast.add({
            type: "success",
            title: "Status updated",
            description: `Applicant status changed to ${nextStatus}.`,
        });
    };

    return (
        <section className="overflow-hidden rounded-xl border border-[#262629] bg-[#151518]">
            <div className="overflow-x-auto">
                <Table className="w-full min-w-[760px] border-collapse text-left">
                    <TableHeader>
                        <TableRow className="border-b border-[#27272a] bg-[#1c1c20] hover:bg-[#1c1c20]">
                            <TableHead className="w-[28%] px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                Applicant
                            </TableHead>
                            {showJobColumn && (
                                <TableHead className="w-[22%] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                    Job Role
                                </TableHead>
                            )}
                            <TableHead className="w-[22%] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                Email
                            </TableHead>
                            <TableHead className="w-[14%] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                Applied
                            </TableHead>
                            <TableHead className="w-[14%] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                Status
                            </TableHead>
                            <TableHead className="px-4 py-3 text-right text-[10px] font-medium uppercase tracking-wider text-[#85858f]">
                                Review Status
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {applications.length === 0 ? (
                            <TableRow className="border-0 hover:bg-transparent">
                                <TableCell
                                    colSpan={showJobColumn ? 6 : 5}
                                    className="px-5 py-16 text-center"
                                >
                                    <p className="text-xs font-medium text-[#a1a1aa]">
                                        No applications yet
                                    </p>
                                    <p className="mt-1 text-[11px] text-[#71717a]">
                                        Applicants who apply to this job will appear here.
                                    </p>
                                </TableCell>
                            </TableRow>
                        ) : (
                            applications.map((app) => {
                                const isUpdating = updatingId === app._id;
                                const badgeClass =
                                    statusStyles[app.status] ?? statusStyles.Pending;

                                return (
                                    <TableRow
                                        key={app._id}
                                        className="border-b border-[#27272a] last:border-0 hover:bg-[#1b1b1f]"
                                    >
                                        <TableCell className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="size-8 border border-[#27272a]">
                                                    <AvatarFallback className="bg-[#25252b] text-[11px] font-medium text-[#e4e4e7]">
                                                        {getInitials(
                                                            app.userName,
                                                            app.userEmail
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-medium text-[#e4e4e7]">
                                                        {app.userName || "Applicant"}
                                                    </p>
                                                    {app.userId && (
                                                        <p className="mt-0.5 truncate text-[10px] text-[#71717a]">
                                                            ID: {app.userId}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>

                                        {showJobColumn && (
                                            <TableCell className="px-4 py-3.5">
                                                <Link
                                                    href={`/dashboard/recruiter/jobs/${app.jobId}/applications`}
                                                    className="block min-w-0 hover:underline"
                                                >
                                                    <p className="truncate text-xs font-medium text-[#e4e4e7]">
                                                        {app.jobTitle || "Job Post"}
                                                    </p>
                                                    {app.companyName && (
                                                        <p className="mt-0.5 truncate text-[10px] text-[#71717a]">
                                                            {app.companyName}
                                                        </p>
                                                    )}
                                                </Link>
                                            </TableCell>
                                        )}

                                        <TableCell className="px-4 py-3.5">
                                            <span className="inline-flex items-center gap-1.5 text-xs text-[#a1a1aa]">
                                                <Mail className="size-3.5 shrink-0 text-[#71717a]" />
                                                {app.userEmail || "—"}
                                            </span>
                                        </TableCell>

                                        <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs text-[#a1a1aa]">
                                            {formatAppliedDate(app.appliedAt)}
                                        </TableCell>

                                        <TableCell className="px-4 py-3.5">
                                            <Badge
                                                variant="outline"
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${badgeClass}`}
                                            >
                                                {app.status}
                                            </Badge>
                                        </TableCell>

                                        <TableCell className="px-4 py-3.5 text-right">
                                            <div className="inline-flex items-center justify-end gap-2">
                                                {isUpdating && (
                                                    <Loader2
                                                        className="size-3.5 animate-spin text-[#a1a1aa]"
                                                        aria-hidden
                                                    />
                                                )}

                                                <select
                                                    value={app.status}
                                                    disabled={isUpdating}
                                                    aria-label={`Update status for ${app.userName || app.userEmail || "applicant"}`}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            app._id,
                                                            e.target
                                                                .value as ApplicationStatus
                                                        )
                                                    }
                                                    className="h-8 rounded-lg border border-[#2a2a30] bg-[#1a1a1f] px-2.5 text-xs text-[#e4e4e7] outline-none transition-colors focus:border-[#6d5ae0] disabled:opacity-60"
                                                >
                                                    {APPLICATION_STATUSES.map((st) => (
                                                        <option
                                                            key={st}
                                                            value={st}
                                                            className="bg-[#151518] text-[#e4e4e7]"
                                                        >
                                                            {st}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}