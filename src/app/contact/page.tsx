import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/simple-pages";
export const metadata: Metadata = { title: "Contact" };
export default function Page() { return <PublicInfoPage title="Contact RANKBOOK" eyebrow="WE’RE HERE TO HELP"><h2>Get in touch</h2><p>For questions about test access, study resources, or your account, use the support area after signing in. Contact details will be published here before public launch.</p><p><strong>Support hours and response times:</strong> to be confirmed.</p></PublicInfoPage>; }
