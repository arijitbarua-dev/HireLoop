"use server";

import { getToken, isNextRedirect } from "@/lib/core/server";

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;

export type JobDoc = {
    _id: string;
    jobTitle: string;
    companyName: string;
    jobCategory: string | null;
    jobType: string;
    remoteAllowed: boolean;
    jobLocation: string;
    deadline: string;
    minSalary: number;
    maxSalary: number;
    frequency: string | null;
    responsibilities: string;
    qualifications: string;
    status: string;
    applicants: number;
    postedAt: string;
};

export const getJob = async (
    recruiterId?: string,
    recruiterEmail?: string
): Promise<JobDoc[]> => {
    try {
        const params = new URLSearchParams();
        if (recruiterId) params.set("recruiterId", recruiterId);
        if (recruiterEmail) params.set("recruiterEmail", recruiterEmail);
        const qs = params.toString();

        const res = await fetch(`${BASE_URL}/jobs${qs ? `?${qs}` : ""}`, {
            cache: "no-store",
        });

        if (!res.ok) {
            console.error(`getJob failed with ${res.status}`);
            return [];
        }

        return res.json();
    } catch (error) {
        console.error("getJob failed:", error);
        return [];
    }
};

// Editing a job is restricted to admins and the job's owner server-side.
export const updateJob = async (
    id: string,
    updatedJob: Partial<JobDoc>
) => {
    let response: Response;
    try {
        const token = await getToken();
        response = await fetch(`${BASE_URL}/jobs/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(updatedJob),
        });
    } catch (error) {
        if (isNextRedirect(error)) throw error;
        throw new Error("Failed to update job");
    }

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || "Failed to update job");
    }

    return response.json();
};

export const getJobById = async (id: string): Promise<JobDoc> => {
    const response = await fetch(`${BASE_URL}/jobs/${id}`, {
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch job");
    }

    return response.json();
};