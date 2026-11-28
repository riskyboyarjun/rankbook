import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Help Centre" };
export default function Page() { return <PublicInfoPage title="Help centre" eyebrow="SUPPORT"><h2>How can we help?</h2><p>Sign in to view your orders, test attempts, and support options. Help articles and support hours will be added before launch.</p></PublicInfoPage>; }
