import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ArrowLeft } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import { stripe } from "@/lib/stripe";
import { getSession } from "@/lib/core/server";
import { checkVerify } from "@/lib/actions/payments";

export default async function SuccessPage({
    searchParams,
}: {
    searchParams: Promise<{ session_id?: string }>;
}) {
    const { session_id } = await searchParams;

    if (!session_id) {
        redirect("/pricing");
    }

    const session = await stripe.checkout.sessions.retrieve(session_id, {
        expand: ["line_items", "payment_intent"],
    });

    if (session.status === "open") {
        redirect("/pricing");
    }

    const userSession = await getSession();

    let verification = null;
    if (session.status === "complete" && session.payment_status === "paid") {
        verification = await checkVerify(
            session_id,
            userSession?.user?.id,
            userSession?.user?.email
        );
    }

    const customerEmail = session.customer_details?.email;
    const planTitle =
        verification?.plan ||
        session.line_items?.data?.[0]?.description ||
        "HireLoop Plan";
    const amountTotal =
        typeof session.amount_total === "number"
            ? `$${(session.amount_total / 100).toFixed(2)}`
            : null;
    const expiresLabel = verification?.expiresAt
        ? new Date(verification.expiresAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
          })
        : null;

    return (
        <div className="min-h-screen bg-[#08080a]">
            <Navbar />

            <main className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-[1296px] items-center justify-center px-4 py-14 sm:px-6">
                <section
                    id="success"
                    className="w-full max-w-[460px] rounded-[15px] border border-[#1e1e22] bg-[#141418] p-8 text-center"
                >
                    <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-[#194a2e] bg-[#10291b]">
                        <CheckCircle2
                            className="size-7 text-[#22c55e]"
                            aria-hidden
                        />
                    </div>

                    <h1 className="mt-5 text-[24px] font-semibold tracking-tight text-white">
                        Payment Successful!
                    </h1>

                    <p className="mt-3 text-[13px] leading-relaxed text-[#9797a2]">
                        Thank you for upgrading to{" "}
                        <span className="font-medium text-[#ededef]">
                            {planTitle}
                        </span>
                        {amountTotal ? ` (${amountTotal})` : ""}.{" "}
                        {expiresLabel && (
                            <>
                                Your premium benefits are active until{" "}
                                <span className="font-medium text-[#ededef]">
                                    {expiresLabel}
                                </span>
                                .{" "}
                            </>
                        )}
                        {customerEmail && (
                            <>
                                A confirmation email has been sent to{" "}
                                <span className="font-medium text-[#ededef]">
                                    {customerEmail}
                                </span>
                                .
                            </>
                        )}
                    </p>

                    <div className="mt-7 flex flex-col gap-3">
                        <Link
                            href="/"
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-white px-5 text-[13px] font-medium text-[#09090b] transition-colors hover:bg-[#e8e8e8]"
                        >
                            <ArrowLeft className="size-4" aria-hidden />
                            Back to Home
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
}