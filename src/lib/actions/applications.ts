"use server";

import { authFetch, getToken, isNextRedirect } from "@/lib/core/server";
import type { ApplicationStatus } from "./statuses";

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;

export type JobApplicationItem = {
    _id: string;
    jobId: string;
    userId: string | null;
    userEmail: string | null;
    userName: string | null;
    status: ApplicationStatus | string;
    appliedAt: string;
    jobTitle?: string;
    companyName?: string;
};

export type JobApplicationsJobInfo = {
    _id: string;
    jobTitle: string;
    companyName: string;
    jobType: string;
    jobLocation: string;
    remoteAllowed: boolean;
    status: string;
    applicants: number;
};

export const getJobApplications = async (
    jobId: string,
    recruiterId?: string,
    recruiterEmail?: string
): Promise<{
    success: boolean;
    data?: { job: JobApplicationsJobInfo; applications: JobApplicationItem[] };
    error?: string;
    status?: number;
}> => {
    try {
        const params = new URLSearchParams();
        if (recruiterId) params.set("recruiterId", recruiterId);
        if (recruiterEmail) params.set("recruiterEmail", recruiterEmail);

        const qs = params.toString();
        const url = `${BASE_URL}/jobs/${jobId}/applications${qs ? `?${qs}` : ""}`;

        // Ownership is checked from the token server-side.
        const res = await authFetch(url);

        const body = await res.json().catch(() => null);

        if (!res.ok) {
            return {
                success: false,
                status: res.status,
                error: body?.error || `Server responded with ${res.status}`,
            };
        }

        return { success: true, data: body };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error("getJobApplications failed:", error);
        return { success: false, error: "Could not reach the server" };
    }
};

export const getRecruiterApplications = async (
    recruiterId?: string,
    recruiterEmail?: string
): Promise<{
    success: boolean;
    data?: JobApplicationItem[];
    error?: string;
}> => {
    try {
        const params = new URLSearchParams();
        if (recruiterId) params.set("recruiterId", recruiterId);
        if (recruiterEmail) params.set("recruiterEmail", recruiterEmail);

        const qs = params.toString();
        const url = `${BASE_URL}/applications/recruiter${qs ? `?${qs}` : ""}`;

        // The list is scoped to the recruiter in the token server-side.
        const res = await authFetch(url);

        const body = await res.json().catch(() => null);

        if (!res.ok) {
            return {
                success: false,
                error: body?.error || `Server responded with ${res.status}`,
            };
        }

        return {
            success: true,
            data: Array.isArray(body?.applications) ? body.applications : [],
        };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error("getRecruiterApplications failed:", error);
        return { success: false, error: "Could not reach the server" };
    }
};

export const updateApplicationStatus = async (
    applicationId: string,
    status: ApplicationStatus,
    recruiterId?: string,
    recruiterEmail?: string
): Promise<{
    success: boolean;
    status?: ApplicationStatus;
    error?: string;
}> => {
    try {
        // The server matches the recruiter against the token, so a forged
        // recruiterId/recruiterEmail in the body is ignored.
        const token = await getToken();
        const res = await fetch(`${BASE_URL}/applications/${applicationId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status, recruiterId, recruiterEmail }),
        });

        const body = await res.json().catch(() => null);

        if (!res.ok) {
            return {
                success: false,
                error: body?.error || `Server responded with ${res.status}`,
            };
        }

        return { success: true, status: body?.status ?? status };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error("updateApplicationStatus failed:", error);
        return { success: false, error: "Could not reach the server" };
    }
};