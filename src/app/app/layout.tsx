import type { Metadata } from "next";
import { StudentShell } from "@/components/student-pages";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <StudentShell>{children}</StudentShell>; }
