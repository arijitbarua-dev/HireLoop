// Status values shared by the applications table and the actions.
// Kept in its own module because `actions/applications.ts` is a "use
// server" file, which may only export async functions.
export const APPLICATION_STATUSES = [
    "Pending",
    "Review",
    "Shortlisted",
    "Interviewing",
    "Offered",
    "Rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
