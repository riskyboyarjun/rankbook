import { TestPlayer } from "@/components/student-pages";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TestPlayer attemptId={id} />;
}
