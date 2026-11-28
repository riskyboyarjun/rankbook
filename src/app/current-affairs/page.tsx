import type { Metadata } from "next";
import { CurrentAffairsList } from "@/components/catalog-pages";
export const metadata: Metadata = { title: "Current Affairs" };
export default function Page() { return <CurrentAffairsList />; }
