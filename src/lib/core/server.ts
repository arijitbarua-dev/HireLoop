import { auth } from "@/lib/auth"
import { redirect } from "next/navigation";
import { headers } from "next/headers"

export const getSession = async () => {
    "use server";
    const session = await auth.api.getSession({
        headers: await headers()
    })
    return session
};

// Any signed-in user (role is enforced by the role-specific layouts).
export const requireSession = async () => {
    const session = await getSession();
    if (!session) {
        redirect("/signin");
    }
    return session;
}

// `role` may be a single role or a list of allowed roles.
export const requireRole = async (role: string | string[]) => {
    const session = await requireSession();
    const allowed = Array.isArray(role) ? role : [role];
    const current = (session.user as { role?: string }).role ?? "";
    if (!allowed.includes(current)) {
        redirect("/unauthorized");
    }
    return session
}

export const getToken = async () => {
    const session = await getSession();
    if (!session) {
        redirect("/signin");
    }
    const token = session.session?.token;
    if (!token) {
        redirect("/unauthorized");
    }
    return token;
}

// `redirect()` signals Next.js by throwing; actions that wrap their work
// in try/catch must re-throw it or the navigation would be swallowed.
export const isNextRedirect = (error: unknown): boolean =>
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT");

export const authFetch = async (api: string) => {
    const token = await getToken();
    const res = await fetch(api, {
        headers: {
            authorization: `Bearer ${token}`
        },
        cache: "no-store",
    })
    return res;
}

export const protectedMutation = async (api: string, method: string, data?: unknown) => {
    const token = await getToken();
    const res = await fetch(api, {
        method: method,
        headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`
        },
        body: data ? JSON.stringify(data) : null
    })
    if (res.status === 401 || res.status === 403) {
        redirect("/unauthorized");
    }
    return res;
}
