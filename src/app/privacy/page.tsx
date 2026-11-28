import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Privacy" };
export default function Page() { return <PublicInfoPage title="Privacy notice" eyebrow="DRAFT — LEGAL REVIEW REQUIRED"><h2>Draft placeholder</h2><p>This page is a placeholder. Publish a privacy notice explaining personal-data collection, purpose, retention, rights, security, and contact details after legal review.</p></PublicInfoPage>; }
