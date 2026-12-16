import { notFound } from "next/navigation";
import { getBlueprint } from "@/lib/store";
import { BlueprintEditor } from "@/components/blueprint-editor";

export const dynamic = "force-dynamic";

export default async function BlueprintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getBlueprint(id);
  if (!record) notFound();

  return (
    <BlueprintEditor
      id={record.id}
      initial={record.blueprint}
      initialDescription={record.description}
      lastBuild={record.lastBuild}
    />
  );
}
