import type { Metadata } from "next";
import { ExamDetail } from "@/components/exam-detail";
export const metadata: Metadata = { title: "Exam Preparation" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ExamDetail slug={slug} />;
}
