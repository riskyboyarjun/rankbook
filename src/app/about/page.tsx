import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "About RANKBOOK" };
export default function Page() { return <PublicInfoPage title="About RANKBOOK" eyebrow="INDEPENDENT EDTECH" />; }
