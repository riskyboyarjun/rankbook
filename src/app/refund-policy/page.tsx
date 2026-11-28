import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Refund Policy" };
export default function Page() { return <PublicInfoPage title="Refund policy" eyebrow="DRAFT — BUSINESS AND LEGAL REVIEW REQUIRED"><h2>Draft placeholder</h2><p>Refund, cancellation, and access-revocation rules must be defined by RANKBOOK and reviewed before purchase flows are enabled.</p></PublicInfoPage>; }
