"use server";

import { authClient } from "@/lib/auth-client";
import { authFetch } from "@/lib/core/server";

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;

export type PlatformUser = {
    _id: string;
    name: string;
    email: string;
    role: string;
    image?: string;
    emailVerified?: boolean;
    banned?: boolean;
    createdAt: string;
    updatedAt: string;
};

// All platform users from the database (admin dashboard).
// The endpoint is admin-only on the Express side, so the request is sent
// with the session's bearer token.
export const getPlatformUsers = async (): Promise<{
    success: boolean;
    data?: PlatformUser[];
    error?: string;
}> => {
    try {
        const res = await authFetch(`${BASE_URL}/users`);

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        console.error("getPlatformUsers failed:", error);
        return { success: false, error: "Could not reach the server" };
    }
};

// Change a user's role (seeker / recruiter / admin) via better-auth admin plugin
export const setUserRole = async (userId: string, role: string) => {
    try {
        const { data, error } = await authClient.admin.setRole({
            userId,
            // better-auth types this against its default roles
            // ("user" | "admin"), but no `roles` option is configured, so
            // the endpoint accepts any string. This app stores
            // seeker / recruiter / admin in the role field.
            role: role as "user" | "admin",
        });

        if (error) {
            return { success: false, error: error.message || "Failed to update role" };
        }

        return { success: true, data };
    } catch (error) {
        console.error("setUserRole failed:", error);
        return { success: false, error: "Could not reach the auth server" };
    }
};

// Suspend (ban) a user account
export const suspendUser = async (userId: string) => {
    try {
        const { data, error } = await authClient.admin.banUser({
            userId,
            banReason: "Suspended by admin",
        });

        if (error) {
            return { success: false, error: error.message || "Failed to suspend user" };
        }

        return { success: true, data };
    } catch (error) {
        console.error("suspendUser failed:", error);
        return { success: false, error: "Could not reach the auth server" };
    }
};

// Reactivate a suspended (banned) user account
export const activateUser = async (userId: string) => {
    try {
        const { data, error } = await authClient.admin.unbanUser({ userId });

        if (error) {
            return { success: false, error: error.message || "Failed to activate user" };
        }

        return { success: true, data };
    } catch (error) {
        console.error("activateUser failed:", error);
        return { success: false, error: "Could not reach the auth server" };
    }
};

// Permanently delete a user account
export const removeUser = async (userId: string) => {
    try {
        const { data, error } = await authClient.admin.removeUser({ userId });

        if (error) {
            return { success: false, error: error.message || "Failed to delete user" };
        }

        return { success: true, data };
    } catch (error) {
        console.error("removeUser failed:", error);
        return { success: false, error: "Could not reach the auth server" };
    }
};
