"use server";

import {
    authFetch,
    getToken,
    isNextRedirect,
    protectedMutation,
} from "@/lib/core/server";

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;

export type JobPayload = {
    jobTitle: string;
    companyName: string;
    jobCategory: string | null;
    jobType: string;
    remoteAllowed: boolean;
    jobLocation: string;
    deadline: string;
    minSalary: string;
    maxSalary: string;
    frequency: string | null;
    responsibilities: string;
    qualifications: string;
    recruiterId?: string;
    recruiterEmail?: string;
};

export const getJobs = async (query: string) => {
    try {
        const res = await fetch(`${BASE_URL}/jobs?${query}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            cache: 'no-store',
        });

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        console.error('getJobs failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
}

// Job creation is recruiter/admin only on the Express side, so the
// request carries the session token (a 401/403 sends the user to
// /unauthorized).
export const createJob = async (data: JobPayload) => {
    try {
        const res = await protectedMutation(`${BASE_URL}/jobs`, "POST", data);

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error('createJob failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};


export const getJobById = async (jobId: string) => {
    try {
        const res = await fetch(`${BASE_URL}/jobs/${jobId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            cache: 'no-store',
        });

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        console.error('getJobById failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};

// Deleting a job requires a token; only admins and the job's owner pass.
// Errors are surfaced to the dialog instead of redirecting.
export const deleteJob = async (jobId: string) => {
    try {
        const token = await getToken();
        const res = await fetch(`${BASE_URL}/jobs/${jobId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            const body = await res.json().catch(() => null);
            return {
                success: false,
                error: body?.error || `Server responded with ${res.status}`,
            };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error('deleteJob failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};

export type ApplicationPayload = {
    jobId: string;
    userId?: string;
    userEmail?: string;
    userName?: string;
};

// Applying for a job is seeker-only on the Express side. The identity is
// taken from the token server-side, so it cannot be spoofed. 403 here can
// also mean "monthly plan limit reached", so the body is returned instead
// of redirecting — the UI shows it as a toast.
export const applyToJob = async (data: ApplicationPayload) => {
    try {
        const token = await getToken();
        const res = await fetch(`${BASE_URL}/applications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });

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
        console.error('applyToJob failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};

export const checkJobApplication = async (
    jobId: string,
    userId?: string,
    userEmail?: string
) => {
    try {
        const params = new URLSearchParams({ jobId });
        if (userId) params.set('userId', userId);
        if (userEmail) params.set('userEmail', userEmail);

        const res = await fetch(`${BASE_URL}/applications/check?${params.toString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            cache: 'no-store',
        });

        if (!res.ok) {
            return { success: false, applied: false };
        }

        const body = await res.json();
        return { success: true, applied: Boolean(body?.applied) };
    } catch (error) {
        console.error('checkJobApplication failed:', error);
        return { success: false, applied: false };
    }
};

export type ApplicationQuota = {
    count: number;
    limit: number;
    remaining: number;
    limitReached: boolean;
};

// How many jobs this seeker applied to this month (free plan limit check)
export const getApplicationCount = async (
    userId?: string,
    userEmail?: string
): Promise<{ success: boolean; data?: ApplicationQuota; error?: string }> => {
    try {
        const params = new URLSearchParams();
        if (userId) params.set('userId', userId);
        if (userEmail) params.set('userEmail', userEmail);

        const res = await fetch(`${BASE_URL}/applications/count?${params.toString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            cache: 'no-store',
        });

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        console.error('getApplicationCount failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};

export type SeekerStats = {
    savedJobs: number;
    totalApplied: number;
    shortlisted: number;
    interviews: number;
    offers: number;
    successRate: number;
};

export type SeekerApplication = {
    _id: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    jobType: string;
    jobLocation: string;
    remoteAllowed: boolean;
    jobCategory: string | null;
    status: string;
    appliedAt: string;
    archived?: boolean;
};

export type SeekerActivity = {
    id: string;
    type: "status" | "alert" | "message";
    role?: string;
    company?: string;
    statusText?: string;
    sender?: string;
    timestamp: string;
    jobId?: string;
};

export type SeekerDashboardData = {
    stats: SeekerStats;
    applications: SeekerApplication[];
    activities: SeekerActivity[];
};

// Seeker applications/stats: the endpoint is seeker-only and reads the
// identity from the token, so the query params are just a fallback.
export const getSeekerApplications = async (
    userId?: string,
    userEmail?: string
): Promise<{ success: boolean; data?: SeekerDashboardData; error?: string }> => {
    try {
        const params = new URLSearchParams();
        if (userId) params.set('userId', userId);
        if (userEmail) params.set('userEmail', userEmail);

        const res = await authFetch(`${BASE_URL}/applications/seeker?${params.toString()}`);

        if (!res.ok) {
            return { success: false, error: `Server responded with ${res.status}` };
        }

        return { success: true, data: await res.json() };
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        console.error('getSeekerApplications failed:', error);
        return { success: false, error: 'Could not reach the server' };
    }
};