import { listBlueprints } from "@/lib/store";
import { Dashboard, type BlueprintSummary } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const records = await listBlueprints();
  const items: BlueprintSummary[] = records.map((r) => ({
    id: r.id,
    name: r.blueprint.server.name,
    description: r.description,
    roles: r.blueprint.roles.length,
    categories: r.blueprint.categories.length,
    channels: r.blueprint.categories.reduce((n, c) => n + c.channels.length, 0),
    updatedAt: r.updatedAt,
    lastBuild: r.lastBuild ? { buildCode: r.lastBuild.buildCode, expiresAt: r.lastBuild.expiresAt } : undefined,
  }));

  return <Dashboard initial={items} />;
}
