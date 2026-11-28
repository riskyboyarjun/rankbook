import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-pages";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <AdminShell>{children}</AdminShell>; }
