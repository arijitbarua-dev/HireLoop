import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, ChevronRight, MapPin, Users } from "lucide-react";

import { getSession } from "@/lib/core/server";
import { getJobApplications } from "@/lib/actions/applications";
import JobApplicationsTable from "@/app/components/JobApplicationsTable";

type Params = Promise<{ id: string }>;

async function ApplicationsContent({ params }: { params: Params }) {
    await connection();

    const { id } = await params;
    const session = await getSession();

    if (!session?.user) {
        return (
            <div className="rounded-xl border border-[#262629] bg-[#151518] p-8 text-center">
                <p className="text-sm font-medium text-[#e4e4e7]">
                    Sign in required
                </p>
                <p className="mt-1 text-xs text-[#85858f]">
                    Please sign in as a recruiter to view job applications.
                </p>
                <Link
                    href="/signin"
                    className="mt-4 inline-flex h-8 items-center rounded-lg bg-[#6d5ae0] px-3 text-xs font-medium text-white hover:bg-[#5b48d6]"
                >
                    Sign In
                </Link>
            </div>
        );
    }

    const result = await getJobApplications(
        id,
        session.user.id,
        session.user.email
    );

    if (!result.success || !result.data) {
        return (
            <div className="rounded-xl border border-[#262629] bg-[#151518] p-8 text-center">
                <p className="text-sm font-medium text-[#e4e4e7]">
                    {result.status === 403
                        ? "Access denied"
                        : "Unable to load applications"}
                </p>
                <p className="mt-1 text-xs text-[#85858f]">
                    {result.error || "This job could not be found."}
                </p>
                <Link
                    href="/dashboard/recruiter/manage-jobs"
                    className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2a2a30] bg-[#1c1c20] px-3 text-xs font-medium text-[#e4e4e7] hover:bg-[#25252b]"
                >
                    <ArrowLeft className="size-3.5" />
                    Back to Manage Jobs
                </Link>
            </div>
        );
    }

    const { job, applications } = result.data;

    return (
        <div className="space-y-5">
            {/* Job Header */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#262629] bg-[#151518] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h1 className="truncate text-lg font-semibold tracking-tight text-[#e4e4e7] sm:text-xl">
                        {job.jobTitle} — Applications
                    </h1>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#85858f]">
                        <span>{job.companyName}</span>
                        <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5" />
                            {job.remoteAllowed
                                ? `Remote (${job.jobLocation})`
                                : job.jobLocation}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#60a5fa]">
                            <Users className="size-3.5" />
                            {applications.length} Total Applicants
                        </span>
                    </div>
                </div>

                <Link
                    href="/dashboard/recruiter/manage-jobs"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#2a2a30] bg-[#1c1c20] px-3 text-xs font-medium text-[#e4e4e7] transition-colors hover:bg-[#25252b]"
                >
                    <ArrowLeft className="size-3.5" />
                    Back to Jobs
                </Link>
            </div>

            {/* Applications Table */}
            <JobApplicationsTable
                initialApplications={applications}
                recruiterId={session.user.id}
                recruiterEmail={session.user.email}
            />
        </div>
    );
}

function ApplicationsFallback() {
    return (
        <div className="space-y-5">
            <div className="h-[88px] animate-pulse rounded-xl border border-[#262629] bg-[#151518]" />
            <div className="h-[320px] animate-pulse rounded-xl border border-[#262629] bg-[#151518]" />
        </div>
    );
}

export default function RecruiterJobApplicationsPage({
    params,
}: {
    params: Params;
}) {
    return (
        <div className="relative min-h-[calc(100vh-88px)] space-y-5 pb-20">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[11px] text-[#85858f]">
                <Link
                    href="/dashboard/recruiter/manage-jobs"
                    className="transition hover:text-[#d4d4d8]"
                >
                    Manage Jobs
                </Link>
                <ChevronRight className="size-3" />
                <span className="text-[#d4d4d8]">Applications</span>
            </nav>

            <Suspense fallback={<ApplicationsFallback />}>
                <ApplicationsContent params={params} />
            </Suspense>
        </div>
    );
}

