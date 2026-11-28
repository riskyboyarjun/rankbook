import type { Metadata } from "next";
import { MaterialLibrary } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Previous Year Questions" };
export default function Page() { return <MaterialLibrary mode="pyq" />; }
