import type { Metadata } from "next";
import { SeriesBrowser } from "@/components/catalog-pages";
export const metadata: Metadata = { title: "Free Practice Tests" };
export default function Page() { return <SeriesBrowser freeOnly />; }
