import type { Metadata } from "next";
import { ArticlePage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Current Affairs Article" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticlePage slug={slug} />;
}
