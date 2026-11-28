"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Briefcase,
    Building2,
    ChartNoAxesCombined,
    Check,
    ChevronDown,
    Crown,
    Loader2,
    User,
    Zap,
    type LucideIcon,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import {
    getPaymentStatus,
    type PaymentStatusResponse,
} from "@/lib/actions/payments";

type Audience = "seekers" | "recruiters";

type Plan = {
    name: string;
    icon: LucideIcon;
    price: number;
    period: string;
    features: string[];
    highlighted?: boolean;
};

// Content per spec: three tiers for job seekers, three for recruiters
const seekerPlans: Plan[] = [
    {
        name: "Free",
        icon: User,
        price: 0,
        period: "forever",
        features: [
            "Browse & save up to 10 jobs",
            "Apply to up to 3 jobs per month",
            "Basic profile",
            "Email alerts",
        ],
    },
    {
        name: "Pro",
        icon: Zap,
        price: 19,
        period: "month",
        highlighted: true,
        features: [
            "Apply to up to 30 jobs per month",
            "Unlimited saved jobs",
            "Application tracking",
            "Salary insights",
        ],
    },
    {
        name: "Premium",
        icon: Crown,
        price: 39,
        period: "month",
        features: [
            "Everything in Pro",
            "Unlimited applications",
            "Profile boost to recruiters",
            "Early access to new jobs",
            "Priority support",
        ],
    },
];

const recruiterPlans: Plan[] = [
    {
        name: "Free",
        icon: Briefcase,
        price: 0,
        period: "forever",
        features: [
            "Up to 3 active job posts",
            "Basic applicant management",
            "Standard listing visibility (great for a company's first year of hiring)",
        ],
    },
    {
        name: "Growth",
        icon: ChartNoAxesCombined,
        price: 49,
        period: "month",
        highlighted: true,
        features: [
            "Up to 10 active job posts",
            "Applicant tracking",
            "Basic analytics",
            "Email support",
        ],
    },
    {
        name: "Enterprise",
        icon: Building2,
        price: 149,
        period: "month",
        features: [
            "Up to 50 active job posts",
            "Advanced analytics dashboard",
            "Featured job listings",
            "Team collaboration",
            "Custom branding",
            "Priority support",
        ],
    },
];

const audiences: { key: Audience; label: string; plans: Plan[] }[] = [
    { key: "seekers", label: "For Job Seekers", plans: seekerPlans },
    { key: "recruiters", label: "For Recruiters", plans: recruiterPlans },
];

// FAQ accordion: cancellation, refunds, payment methods, plan switching
const faqs = [
    {
        q: "How do I cancel my subscription?",
        a: "You can cancel anytime from Settings → Billing. Your plan stays active until the end of the current billing period, and you won't be charged again — there are no cancellation fees.",
    },
    {
        q: "Can I get a refund?",
        a: "If you're not satisfied, contact us within 7 days of your first purchase for a full refund. After that, refunds are handled case by case — billing errors are always refunded in full.",
    },
    {
        q: "What payment methods do you accept?",
        a: "We accept all major credit and debit cards (Visa, Mastercard, American Express) as well as PayPal. All plans are billed in USD and processed through a secure payment provider.",
    },
    {
        q: "Can I switch between plans?",
        a: "Yes — you can upgrade or downgrade at any time from your billing settings. Upgrades take effect immediately with prorated pricing, while downgrades take effect at the start of your next billing cycle.",
    },
];

export default function PricingView() {
    const router = useRouter();
    const { data: session, isPending: isSessionPending } = useSession();

    const [audience, setAudience] = useState<Audience>("seekers");
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const [subscription, setSubscription] = useState<PaymentStatusResponse | null>(
        null
    );

    const userId = session?.user?.id;
    const userEmail = session?.user?.email;

    useEffect(() => {
        if (isSessionPending || (!userId && !userEmail)) return;
        let cancelled = false;
        getPaymentStatus(userId, userEmail).then((status) => {
            if (!cancelled) setSubscription(status);
        });
        return () => {
            cancelled = true;
        };
    }, [isSessionPending, userId, userEmail]);

    const plans =
        audiences.find((item) => item.key === audience)?.plans ?? seekerPlans;

    const handleChoosePlan = async (plan: Plan) => {
        if (isSessionPending || loadingPlan) return;

        if (!session?.user) {
            router.push("/signin");
            return;
        }

        if (plan.price === 0) {
            const role = (session.user as { role?: string }).role || "seeker";
            router.push(`/dashboard/${role}`);
            return;
        }

        setLoadingPlan(plan.name);
        setCheckoutError(null);

        try {
            const res = await fetch("/api/checkout_sessions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    planName: plan.name,
                    amount: plan.price,
                }),
            });

            if (res.status === 401) {
                router.push("/signin");
                return;
            }

            const data = await res.json().catch(() => null);

            if (!res.ok || !data?.url) {
                setCheckoutError(
                    data?.error || "Unable to start checkout. Please try again."
                );
                setLoadingPlan(null);
                return;
            }

            window.location.assign(data.url);
        } catch {
            setCheckoutError("Could not reach the payment server.");
            setLoadingPlan(null);
        }
    };

    return (
        <main className="mx-auto w-full max-w-[1296px] px-4 pb-20 pt-10 sm:px-6 lg:px-[45px]">
            {/* Heading */}
            <div className="mx-auto max-w-[560px] text-center">
                <h1 className="text-[32px] font-semibold leading-none tracking-[-1.2px] text-white sm:text-[36px]">
                    Pricing
                </h1>

                <p className="mx-auto mt-3 max-w-[460px] text-[14px] leading-relaxed text-[#9797a2]">
                    Simple, transparent pricing for job seekers and recruiters.
                    Start free — upgrade any time.
                </p>
            </div>

            {/* Audience toggle */}
            <div className="mt-8 flex justify-center">
                <div className="flex items-center gap-1 rounded-full border border-[#292929] bg-[#141418] p-1">
                    {audiences.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => setAudience(item.key)}
                            aria-pressed={audience === item.key}
                            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                                audience === item.key
                                    ? "bg-white text-black"
                                    : "text-[#9797a2] hover:text-white"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Pricing cards */}
            {checkoutError && (
                <p
                    role="alert"
                    className="mx-auto mt-6 max-w-[980px] text-center text-[13px] text-red-400"
                >
                    {checkoutError}
                </p>
            )}

            <div className="mx-auto mt-8 grid w-full max-w-[980px] grid-cols-1 items-stretch gap-5 md:grid-cols-3">
                {plans.map((plan) => {
                    const Icon = plan.icon;

                    return (
                        <div
                            key={plan.name}
                            className={`flex flex-col overflow-hidden rounded-[15px] border ${
                                plan.highlighted
                                    ? "border-[#303030] bg-gradient-to-b from-[#1b1b21] to-[#101013]"
                                    : "border-[#1e1e22] bg-[#141418]"
                            }`}
                        >
                            {/* Card header: plan + price */}
                            <div className="px-5 pt-5">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[7px] border border-[#292929] bg-[#0d0d10]">
                                        <Icon
                                            size={15}
                                            strokeWidth={1.8}
                                            className="text-[#b8b8b8]"
                                            aria-hidden
                                        />
                                    </div>

                                    <h3 className="text-[15px] font-semibold text-white">
                                        {plan.name}
                                    </h3>
                                </div>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-[30px] font-semibold leading-none tracking-[-1px] text-white">
                                        ${plan.price}
                                    </span>

                                    <span className="text-[12px] text-[#9797a2]">
                                        /{plan.period}
                                    </span>
                                </div>
                            </div>

                            {/* Features */}
                            <ul className="flex-1 space-y-2.5 px-5 pt-6">
                                {plan.features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-start gap-2.5"
                                    >
                                        <span className="mt-0.5 flex size-[15px] shrink-0 items-center justify-center rounded-[4px] bg-[#292929]">
                                            <Check
                                                size={10}
                                                strokeWidth={2.4}
                                                className="text-white"
                                                aria-hidden
                                            />
                                        </span>

                                        <span className="text-[13px] leading-5 text-[#a5a5a5]">
                                            {feature}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            {/* CTA */}
                            <div className="px-5 pb-5 pt-5">
                                {(() => {
                                    const isCurrentPlan = Boolean(
                                        subscription?.isPremium &&
                                            subscription.plan.toLowerCase() ===
                                                plan.name.toLowerCase()
                                    );
                                    return (
                                        <button
                                            type="button"
                                            onClick={() => handleChoosePlan(plan)}
                                            disabled={
                                                isCurrentPlan ||
                                                Boolean(loadingPlan) ||
                                                isSessionPending
                                            }
                                            className={`group flex h-9 w-full items-center justify-between rounded-[7px] px-3 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                                isCurrentPlan
                                                    ? "border border-[#194a2e] bg-[#10291b] text-[#22c55e]"
                                                    : plan.highlighted
                                                    ? "bg-white text-black hover:bg-[#e8e8e8]"
                                                    : "bg-[#292929] text-white hover:bg-[#383838]"
                                            }`}
                                        >
                                            {isCurrentPlan
                                                ? "Current Plan"
                                                : loadingPlan === plan.name
                                                ? "Redirecting..."
                                                : "Choose This Plan"}

                                            {isCurrentPlan ? (
                                                <Check size={13} aria-hidden />
                                            ) : loadingPlan === plan.name ? (
                                                <Loader2
                                                    size={13}
                                                    className="animate-spin"
                                                    aria-hidden
                                                />
                                            ) : (
                                                <ArrowRight
                                                    size={13}
                                                    strokeWidth={1.6}
                                                    className="transition-transform group-hover:translate-x-1"
                                                    aria-hidden
                                                />
                                            )}
                                        </button>
                                    );
                                })()}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* FAQ accordion */}
            <section className="mx-auto mt-16 w-full max-w-[760px]">
                <h2 className="text-center text-[24px] font-semibold tracking-[-0.6px] text-white">
                    Frequently Asked Questions
                </h2>

                <div className="mt-6 flex flex-col gap-3">
                    {faqs.map((faq, index) => {
                        const open = openFaq === index;

                        return (
                            <div
                                key={faq.q}
                                className="overflow-hidden rounded-[8px] border border-[#1e1e22] bg-[#141418]"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenFaq(open ? null : index)
                                    }
                                    aria-expanded={open}
                                    aria-controls={`faq-panel-${index}`}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                                >
                                    <span className="text-[14px] font-medium text-[#ededef]">
                                        {faq.q}
                                    </span>

                                    <ChevronDown
                                        className={`size-4 shrink-0 text-[#6e6e78] transition-transform ${
                                            open ? "rotate-180" : ""
                                        }`}
                                        aria-hidden
                                    />
                                </button>

                                {open && (
                                    <p
                                        id={`faq-panel-${index}`}
                                        className="px-5 pb-4 text-[13px] leading-6 text-[#8f8f98]"
                                    >
                                        {faq.a}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}