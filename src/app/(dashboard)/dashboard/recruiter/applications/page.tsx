import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { getSession } from "@/lib/core/server";
import { getRecruiterApplications } from "@/lib/actions/applications";
import JobApplicationsTable from "@/app/components/JobApplicationsTable";

async function RecruiterApplicationsContent() {
    await connection();

    const session = await getSession();

    if (!session?.user) {
        return (
            <div className="rounded-xl border border-[#262629] bg-[#151518] p-8 text-center">
                <p className="text-sm font-medium text-[#e4e4e7]">
                    Sign in required
                </p>
                <p className="mt-1 text-xs text-[#85858f]">
                    Please sign in as a recruiter to review applications.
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

    const result = await getRecruiterApplications(
        session.user.id,
        session.user.email
    );

    const applications = result.success && result.data ? result.data : [];

    return (
        <JobApplicationsTable
            initialApplications={applications}
            recruiterId={session.user.id}
            recruiterEmail={session.user.email}
            showJobColumn
        />
    );
}

function ApplicationsTableSkeleton() {
    return (
        <div className="h-[340px] animate-pulse rounded-xl border border-[#262629] bg-[#151518]" />
    );
}

export default function RecruiterApplicationsPage() {
    return (
        <div className="relative min-h-[calc(100vh-88px)] space-y-5 pb-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-[#e4e4e7] sm:text-2xl">
                        Applications
                    </h1>
                    <p className="mt-1 text-xs text-[#85858f] sm:text-[13px]">
                        Review candidates across your job posts and update their
                        hiring status.
                    </p>
                </div>

                <Link
                    href="/dashboard/recruiter/manage-jobs"
                    className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#2a2a30] bg-[#1c1c20] px-3 text-xs font-medium text-[#e4e4e7] transition-colors hover:bg-[#25252b]"
                >
                    Manage Jobs
                </Link>
            </div>

            <Suspense fallback={<ApplicationsTableSkeleton />}>
                <RecruiterApplicationsContent />
            </Suspense>
        </div>
    );
}

