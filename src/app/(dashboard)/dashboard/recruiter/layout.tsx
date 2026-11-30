import React from "react";
import { requireRole } from "@/lib/core/server";

export default async function RecruiterLayout({ children }: { children: React.ReactNode }) {
    await requireRole("recruite"); 
    return children;
}