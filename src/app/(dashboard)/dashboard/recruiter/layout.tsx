import React, { Suspense } from "react";
import { requireRole } from "@/lib/core/server";

// Role guard: blocks until the session resolves, then redirects on a
// mismatch — intentionally not instant.
export const instant = false;

// The session lookup is dynamic, so it runs inside a Suspense boundary:
// children never render before the role is confirmed.
async function RoleGuard({ children }: { children: React.ReactNode }) {
    await requireRole("recruiter");
    return children;
}

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#0e0e10]" aria-busy />
            }
        >
            <RoleGuard>{children}</RoleGuard>
        </Suspense>
    );
}
