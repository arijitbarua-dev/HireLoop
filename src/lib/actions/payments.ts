const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;

export type PaymentVerifyResponse = {
    success: boolean;
    alreadyVerified?: boolean;
    message?: string;
    plan?: string;
    expiresAt?: string;
};

export type PaymentStatusResponse = {
    isPremium: boolean;
    plan: string;
    planExpiresAt: string | null;
    monthlyLimit: number | null;
};

export const checkVerify = async (
    sessionId: string,
    userId?: string,
    userEmail?: string
): Promise<PaymentVerifyResponse> => {
    try {
        const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionId, userId, userEmail }),
            cache: "no-store",
        });

        const data = await response.json().catch(() => null);
        return (
            data ?? {
                success: false,
                message: `Server responded with ${response.status}`,
            }
        );
    } catch (error) {
        console.error("checkVerify failed:", error);
        return { success: false, message: "Could not reach payment server" };
    }
};

export type AdminPayment = {
    _id: string;
    sessionId: string;
    status?: string;
    payment_status?: string;
    customer_email: string | null;
    userId: string | null;
    planName: string;
    amountTotal: number | null;
    payment_date: string;
    expiresAt?: string;
    payment_intent?: string;
};

// All payments from the database (admin payments page)
export const getAllPayments = async (): Promise<{
    success: boolean;
    data?: AdminPayment[];
    error?: string;
}> => {
    try {
        const response = await fetch(`${BASE_URL}/payments`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
        });

        if (!response.ok) {
            return {
                success: false,
                error: `Server responded with ${response.status}`,
            };
        }

        return { success: true, data: await response.json() };
    } catch (error) {
        console.error("getAllPayments failed:", error);
        return { success: false, error: "Could not reach the server" };
    }
};

export const getPaymentStatus = async (
    userId?: string,
    userEmail?: string
): Promise<PaymentStatusResponse> => {
    try {
        const params = new URLSearchParams();
        if (userId) params.set("userId", userId);
        if (userEmail) params.set("userEmail", userEmail);

        const response = await fetch(
            `${BASE_URL}/payments/status?${params.toString()}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            return {
                isPremium: false,
                plan: "Free",
                planExpiresAt: null,
                monthlyLimit: 3,
            };
        }

        return response.json();
    } catch (error) {
        console.error("getPaymentStatus failed:", error);
        return {
            isPremium: false,
            plan: "Free",
            planExpiresAt: null,
            monthlyLimit: 3,
        };
    }
};