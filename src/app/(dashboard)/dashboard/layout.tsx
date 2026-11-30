
import { Suspense } from "react";

import { DashboardSidebar } from "@/app/components/DashboardSidebar";

import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";
import { requireSession } from "@/lib/core/server";

// Auth checks (`requireSession` / `requireRole`) must block before any
// dashboard content renders — that is the point of a guard — so this
// segment opts out of Next 16's instant-navigation validation. The role
// layouts below export their own `false` for the same reason.
export const instant = false;

// The session check blocks rendering (auth state cannot be assumed), so it
// runs inside a Suspense boundary: Next renders this fallback as the static
// shell and streams the real layout in once the session resolves.
async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
    // This layout wraps every role section (seeker, recruiter, admin), so
    // it only checks that someone is signed in. Each section enforces its
    // own role in its own layout.
    await requireSession();

    return (
        <SidebarProvider>
            <Suspense
                fallback={
                    <div className="hidden w-64 shrink-0 border-r border-[#222225] bg-[#09090b] md:block" />
                }
            >
                <DashboardSidebar />
            </Suspense>

            <SidebarInset className="min-w-0 bg-[#0e0e10]">
                {/* Top Header */}
                <header className="flex h-11 shrink-0 items-center gap-3 border-b border-[#242427] bg-[#0e0e10] px-4">
                    <SidebarTrigger className="text-[#a1a1aa] hover:text-white" />
                    <Separator
                        orientation="vertical"
                        className="h-4 bg-[#333338]"
                    />
                </header>

                <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}

const DashboardLayout = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#0e0e10]" aria-busy />
            }
        >
            <AuthenticatedShell>{children}</AuthenticatedShell>
        </Suspense>
    );
};

export default DashboardLayout;
