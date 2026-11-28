import type { Metadata } from "next";
import { SeriesDetail } from "@/components/catalog-pages";
export const metadata: Metadata = { title: "Test Series Details" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SeriesDetail slug={slug} />;
}
