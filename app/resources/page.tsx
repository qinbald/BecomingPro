import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
import { ResourcesClient, type ResourceItem } from "../../components/resources/resources-client";
import { idSchema } from "../../lib/schemas/learning";
import { loadConfig } from "../../lib/server/config";
import { getDatabase } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { listResources } from "../../lib/server/resources";
import { readSettings } from "../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

type SearchParams = Promise<{ id?: string; new?: string }>;

export default async function ResourcesPage({ searchParams }: { searchParams: SearchParams }) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();
  const params = await searchParams;
  const selectedId = idSchema.safeParse(params.id).success ? params.id! : null;
  const startCreating = params.new === "1";

  const settings = await readSettings();
  const db = await getDatabase();
  const [resResult, topics] = await Promise.all([
    listResources(db, { includeArchived: true, limit: 100, offset: 0 }),
    db.topic.findMany({
      where: { archivedAt: null, module: { archivedAt: null } },
      orderBy: [{ module: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true },
    }),
  ]);

  const initialResources: ResourceItem[] = resResult.data.map((r) => ({
    id: r.id,
    topicId: r.topicId,
    title: r.title,
    type: r.type,
    url: r.url,
    citation: r.citation,
    notes: r.notes,
    attribution: r.attribution,
    studyStatus: r.studyStatus as "SAVED" | "READ",
    origin: r.origin,
    archivedAt: r.archivedAt ? r.archivedAt.toISOString() : null,
    topic: r.topic
      ? { id: r.topic.id, title: r.topic.title, effectivelyArchived: r.topic.effectivelyArchived }
      : null,
  }));

  return (
    <WorkspaceShell theme={settings.theme} epoch={settings.workspaceEpoch}>
      <div className="page-header">
        <h1>Sumber Belajar &amp; Referensi</h1>
        <p className="muted">
          24 rujukan resmi bawaan (RFC, Cisco, IANA, Wireshark, MikroTik, AWS, Ansible) dan koleksi tautan atau sitasi pribadi Anda.
        </p>
      </div>

      <ResourcesClient
        epoch={settings.workspaceEpoch}
        initialResources={initialResources}
        topics={topics}
        initialSelectedId={selectedId}
        startCreating={startCreating}
      />
    </WorkspaceShell>
  );
}
