import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "../../components/layout/workspace-shell";
import { NotesClient, type NoteItem } from "../../components/notes/notes-client";
import { idSchema } from "../../lib/schemas/learning";
import { loadConfig } from "../../lib/server/config";
import { getDatabase } from "../../lib/server/db";
import { allowsLocalRequest } from "../../lib/server/guard";
import { listNotes } from "../../lib/server/notes";
import { readSettings } from "../../lib/server/workspace";

export const dynamic = "force-dynamic";
const local = loadConfig();

type SearchParams = Promise<{ id?: string; new?: string }>;

export default async function NotesPage({ searchParams }: { searchParams: SearchParams }) {
  if (!allowsLocalRequest(await headers(), "GET", local)) notFound();
  const params = await searchParams;
  const selectedId = idSchema.safeParse(params.id).success ? params.id! : null;
  const startCreating = params.new === "1";

  const settings = await readSettings();
  const db = await getDatabase();
  const [notesResult, topics] = await Promise.all([
    listNotes(db, { includeArchived: true, limit: 100, offset: 0 }),
    db.topic.findMany({
      where: { archivedAt: null, module: { archivedAt: null } },
      orderBy: [{ module: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, title: true },
    }),
  ]);

  const initialNotes: NoteItem[] = notesResult.data.map((n) => ({
    ...n,
    kind: n.kind as "GENERAL" | "PRACTICE",
    archivedAt: n.archivedAt ? n.archivedAt.toISOString() : null,
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  }));

  return (
    <WorkspaceShell theme={settings.theme} epoch={settings.workspaceEpoch}>
      <div className="page-header">
        <h1>Catatan Pribadi</h1>
        <p className="muted">
          Catat ringkasan pemahaman, konsep yang belum dipahami, hasil latihan, dan troubleshooting tanpa memengaruhi materi kurikulum.
        </p>
      </div>

      <NotesClient
        epoch={settings.workspaceEpoch}
        timezone={settings.timezone}
        initialNotes={initialNotes}
        topics={topics}
        initialSelectedId={selectedId}
        startCreating={startCreating}
      />
    </WorkspaceShell>
  );
}
