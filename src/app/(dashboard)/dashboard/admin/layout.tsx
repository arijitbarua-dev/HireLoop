import React from "react";
import { requireRole } from "@/lib/core/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    await requireRole("admin"); 
    return children;
}