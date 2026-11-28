import type { Metadata } from "next";
import { ExamBrowser } from "@/components/catalog-pages";
export const metadata: Metadata = { title: "Explore Exams" };
export default function Page() { return <ExamBrowser />; }
