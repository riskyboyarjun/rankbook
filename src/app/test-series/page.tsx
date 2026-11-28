import type { Metadata } from "next";
import { SeriesBrowser } from "@/components/catalog-pages";
export const metadata: Metadata = { title: "Test Series" };
export default function Page() { return <SeriesBrowser />; }
