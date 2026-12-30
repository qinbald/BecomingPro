import { createHash, randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createTestDatabase } from "../support/database";
import { makeMinimalJpeg, makeMinimalPng, makeMinimalWebp } from "../support/images";
import { requestLocal, startTestServer } from "../support/local-server";

test("mengelola ilustrasi, gambar, sumber belajar, catatan, dan pencarian melalui HTTP", async () => {
  const fixture = createTestDatabase();
  let server: Awaited<ReturnType<typeof startTestServer>> | undefined;
  try {
    fixture.migrate();
    fixture.seed();
    server = await startTestServer(fixture.env);
    const origin = server.origin;
    const settings = await requestLocal(origin, "/api/settings", "GET");
    const epoch = JSON.parse(settings.text).data.workspaceEpoch as string;

    async function call(path: string, status: number, method = "GET", body?: unknown, overrides: Record<string, string> = {}) {
      const headers: Record<string, string> = method === "GET"
        ? overrides
        : {
            Origin: origin,
            "X-NetPath-Epoch": epoch,
            ...(body === undefined ? {} : { "Content-Type": "application/json" }),
            ...overrides,
          };
      const response = await requestLocal(
        origin,
        "/api/" + path,
        method,
        headers,
        body === undefined ? [] : [JSON.stringify(body)],
      );
      expect(response.status, `${method} /api/${path} -> ${response.text}`).toBe(status);
      expect(response.headers.get("cache-control")).toContain("no-store");
      return response.text ? JSON.parse(response.text) : null;
    }

    // 1. Seeded built-in illustrations & resources visible immediately
    const topicsRes = await call("topics?q=VLAN", 200);
    const vlanTopic = topicsRes.data.find((t: { slug: string }) => t.slug === "vlan-dan-inter-vlan");
    expect(vlanTopic).toBeTruthy();

    const topicDetail = (await call("topics/" + vlanTopic.id, 200)).data;
    expect(topicDetail.illustrations).toHaveLength(1);
    expect(topicDetail.illustrations[0]).toMatchObject({
      kind: "BUILTIN",
      diagramKey: "vlan",
      origin: "BUILTIN",
    });

    const seededResources = await call("resources?origin=BUILTIN&limit=50", 200);
    expect(seededResources.meta.total).toBe(24);
    expect(seededResources.data.every((r: { origin: string }) => r.origin === "BUILTIN")).toBe(true);

    // 2. Illustrations: BUILTIN, LINK, IMAGE upload/download, security checks, orphan deletion
    const linkVisual = (await call(`topics/${vlanTopic.id}/illustrations`, 201, "POST", {
      kind: "LINK",
      externalUrl: "https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/14976-50.html",
      title: "Diagram referensi inter-VLAN Cisco",
      alt: "Tautan diagram resmi Cisco",
      source: "Cisco Systems",
    })).data;
    expect(linkVisual).toMatchObject({ kind: "LINK", origin: "USER" });

    // Reject invalid diagramKey & javascript URL
    await call(`topics/${vlanTopic.id}/illustrations`, 422, "POST", {
      kind: "BUILTIN", diagramKey: "unknown-key", title: "Salah", alt: "Alt",
    });
    await call(`topics/${vlanTopic.id}/illustrations`, 422, "POST", {
      kind: "LINK", externalUrl: "javascript:alert(1)", title: "XSS", alt: "Alt",
    });

    // Multipart IMAGE upload (PNG, JPEG, WebP)
    async function uploadImage(
      bytes: Uint8Array,
      filename: string,
      declaredMime: string,
      extraHeaders: Record<string, string> = {},
    ) {
      const form = new FormData();
      form.set("title", "Unggahan " + filename);
      form.set("alt", "Deskripsi gambar " + filename);
      form.set("caption", "Hasil capture lab");
      form.set("file", new File([new Uint8Array(bytes)], filename, { type: declaredMime }));
      return fetch(`${origin}/api/topics/${vlanTopic.id}/illustrations`, {
        method: "POST",
        headers: { Origin: origin, "X-NetPath-Epoch": epoch, ...extraHeaders },
        body: form,
      });
    }

    const pngBytes = makeMinimalPng(32, 24);
    const pngResp = await uploadImage(pngBytes, "vlan-capture.png", "image/png");
    expect(pngResp.status).toBe(201);
    const pngVisual = (await pngResp.json()).data;
    expect(pngVisual).toMatchObject({
      kind: "IMAGE",
      imageUrl: `/api/images/${pngVisual.imageId}`,
      image: {
        mime: "image/png",
        size: pngBytes.byteLength,
        sha256: createHash("sha256").update(pngBytes).digest("hex"),
      },
    });

    // Download binary image and verify headers & exact bytes
    const downloaded = await fetch(`${origin}${pngVisual.imageUrl}`);
    expect(downloaded.status).toBe(200);
    expect(downloaded.headers.get("content-type")).toBe("image/png");
    expect(downloaded.headers.get("x-content-type-options")).toBe("nosniff");
    expect(downloaded.headers.get("cache-control")).toContain("no-store");
    expect(downloaded.headers.get("content-security-policy")).toContain("sandbox");
    const downloadedBytes = new Uint8Array(await downloaded.arrayBuffer());
    expect(Buffer.compare(downloadedBytes, pngBytes)).toBe(0);

    // Local guard blocks foreign Host on image download & foreign Origin on multipart upload
    const deniedImage = await requestLocal(origin, pngVisual.imageUrl, "GET", { Host: "remote.invalid" });
    expect(deniedImage.status).toBe(403);
    const deniedUpload = await uploadImage(pngBytes, "x.png", "image/png", { Origin: "https://evil.invalid" });
    expect(deniedUpload.status).toBe(403);

    // Reject spoofed SVG/HTML disguised as image/png
    const svgResp = await uploadImage(
      new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'),
      "fake.png",
      "image/png",
    );
    expect(svgResp.status).toBe(415);
    const htmlResp = await uploadImage(
      new TextEncoder().encode("<html><script>alert(1)</script></html>"),
      "fake.jpg",
      "image/jpeg",
    );
    expect(htmlResp.status).toBe(415);

    // JPEG and WebP uploads succeed
    const jpegResp = await uploadImage(makeMinimalJpeg(40, 30), "switch.jpg", "image/jpeg");
    expect(jpegResp.status).toBe(201);
    const webpResp = await uploadImage(makeMinimalWebp(40, 30), "trunk.webp", "image/webp");
    expect(webpResp.status).toBe(201);

    // Patch illustration metadata & delete removes orphan image
    await call(`illustrations/${pngVisual.id}`, 200, "PATCH", { title: "Capture VLAN diperbarui", sortOrder: 150 });
    await call(`illustrations/${pngVisual.id}`, 204, "DELETE");
    const afterDeleteImg = await fetch(`${origin}${pngVisual.imageUrl}`);
    expect(afterDeleteImg.status).toBe(404);

    // 3. Resources: topic-linked + citation-only + validation + archive
    const userRes = (await call("resources", 201, "POST", {
      title: "Panduan Trunk 802.1Q",
      type: "DOC",
      url: "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960/software/release/12-2_55_se/configuration/guide/2960_scg/swvlan.html",
      topicId: vlanTopic.id,
      notes: "Bandingkan native VLAN dan tagged VLAN.",
    })).data;
    expect(userRes).toMatchObject({ origin: "USER", studyStatus: "SAVED", topicId: vlanTopic.id });
    await call("resources", 422, "POST", { title: "Bad", type: "DOC", url: "javascript:alert(1)" });
    await call("resources", 422, "POST", { title: "Creds", type: "DOC", url: "https://user:pass@example.com/a" });
    await call(`resources/${userRes.id}`, 200, "PATCH", { studyStatus: "READ" });

    // 4. Notes: create, conflict 409, independence from topic status/checklist, dashboard recentNotes
    const note = (await call("notes", 201, "POST", {
      title: "Catatan troubleshooting trunk VLAN",
      bodyMarkdown: "Native VLAN mismatch menyebabkan trafik untagged masuk VLAN berbeda.",
      kind: "PRACTICE",
      tagText: "troubleshooting, vlan",
      topicId: vlanTopic.id,
      pinned: true,
    })).data;
    expect(note).toMatchObject({ version: 1, kind: "PRACTICE", pinned: true });

    const noteUpdated = (await call(`notes/${note.id}`, 200, "PATCH", {
      expectedVersion: 1,
      title: "Catatan troubleshooting trunk VLAN v2",
    })).data;
    expect(noteUpdated.version).toBe(2);

    // Stale version rejected with 409
    const conflict = await call(`notes/${note.id}`, 409, "PATCH", {
      expectedVersion: 1,
      title: "Tab lama",
    });
    expect(conflict.error.code).toBe("VERSION_CONFLICT");

    // Stale epoch rejected with 409
    await call(`notes/${note.id}`, 409, "PATCH", {
      expectedVersion: 2,
      title: "Epoch lama",
    }, { "X-NetPath-Epoch": randomUUID() });

    // Verify topic status and version untouched by note mutations
    const vlanAfterNotes = (await call("topics/" + vlanTopic.id, 200)).data;
    expect(vlanAfterNotes).toMatchObject({ status: "NOT_STARTED", version: 1 });
    expect(vlanAfterNotes.notes).toHaveLength(1);
    expect(vlanAfterNotes.resources).toHaveLength(1);

    // Dashboard shows recentNotes
    const dash = (await call("dashboard", 200)).data;
    expect(dash.recentNotes).toHaveLength(1);
    expect(dash.recentNotes[0].id).toBe(note.id);

    // 5. Global search: grouped results, literal wildcards, local guard
    const search = (await call("search?q=troubleshooting", 200)).data;
    expect(search.notes.items.some((item: { id: string }) => item.id === note.id)).toBe(true);
    const wildcard = (await call("search?q=%25", 200)).data;
    expect(wildcard.topics.total + wildcard.notes.total + wildcard.resources.total).toBe(0);
    const deniedSearch = await requestLocal(origin, "/api/search?q=VLAN", "GET", { Host: "remote.invalid" });
    expect(deniedSearch.status).toBe(403);

    // 6. Restart server and confirm persistence
    await server.close();
    server = await startTestServer(fixture.env);
    const persistedNote = JSON.parse((await requestLocal(server.origin, `/api/notes/${note.id}`, "GET")).text).data;
    expect(persistedNote).toMatchObject({ title: "Catatan troubleshooting trunk VLAN v2", version: 2 });
    const persistedRes = JSON.parse((await requestLocal(server.origin, `/api/resources/${userRes.id}`, "GET")).text).data;
    expect(persistedRes).toMatchObject({ studyStatus: "READ", origin: "USER" });
  } finally {
    try {
      await server?.close();
    } finally {
      fixture.dispose();
    }
  }
});
