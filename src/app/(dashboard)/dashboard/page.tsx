"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useSession } from "@/lib/auth-client";

// OAuth callbacks land here (`callbackURL: "/dashboard"`). Once the
// session is known, send each role to its own dashboard — admins go
// straight to /dashboard/admin.
const dashboardPathByRole: Record<string, string> = {
    seeker: "/dashboard/seeker",
    recruiter: "/dashboard/recruiter",
    admin: "/dashboard/admin",
};

export default function DashboardPage() {
    const router = useRouter();
    const { data: session, isPending } = useSession();

    useEffect(() => {
        if (isPending) return;

        if (!session) {
            router.replace("/signin");
            return;
        }

        const role = (session.user as { role?: string } | undefined)?.role;
        router.replace(dashboardPathByRole[role ?? ""] ?? "/dashboard/seeker");
    }, [session, isPending, router]);

    return (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#0e0e10]">
            <Loader2
                className="size-6 animate-spin text-[#6251FF]"
                aria-hidden
            />
            <span className="sr-only">Redirecting to your dashboard…</span>
        </div>
    );
}
