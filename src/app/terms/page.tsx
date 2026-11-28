import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Terms of Service" };
export default function Page() { return <PublicInfoPage title="Terms of service" eyebrow="DRAFT — LEGAL REVIEW REQUIRED"><h2>Draft placeholder</h2><p>This page is a placeholder, not a binding set of terms. RANKBOOK must publish terms reviewed by qualified Indian legal counsel before accepting registrations or payments.</p></PublicInfoPage>; }
