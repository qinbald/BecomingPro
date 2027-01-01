"use client";

import Link from "next/link";
import { useState } from "react";
import type { JourneyMode } from "../../lib/practice/netpath-practice-logic";
import { IPv4SubnetLab } from "./ipv4-subnet-lab";
import { PacketJourneyLab } from "./packet-journey-lab";

type TopicOption = { id: string; title: string };

export function PracticeWorkspace({
  epoch,
  topics,
  initialTool,
  initialMode,
  linkedTopic,
}: {
  epoch: string;
  topics: readonly TopicOption[];
  initialTool: "subnet" | "packet";
  initialMode: JourneyMode;
  linkedTopic: TopicOption | null;
}) {
  const [tool, setTool] = useState<"subnet" | "packet">(initialTool);
  const [mode, setMode] = useState<JourneyMode>(initialMode);

  function syncUrl(nextTool: "subnet" | "packet", nextMode: JourneyMode) {
    const url = new URL(window.location.href);
    url.searchParams.set("tool", nextTool);
    if (nextTool === "packet") url.searchParams.set("mode", nextMode);
    else url.searchParams.delete("mode");
    if (linkedTopic) url.searchParams.set("topicId", linkedTopic.id);
    window.history.replaceState(null, "", url.toString());
  }

  function switchTool(nextTool: "subnet" | "packet") {
    setTool(nextTool);
    syncUrl(nextTool, mode);
  }

  return (
    <div className="practice-workspace">
      {linkedTopic && (
        <div className="linked-topic-bar">
          <span>
            Latihan terkait materi: <strong>{linkedTopic.title}</strong>
          </span>
          <Link href={`/learn/${linkedTopic.id}#latihan-materi`} className="md-link">
            Kembali ke materi
          </Link>
        </div>
      )}

      <div className="tool-tabs" role="tablist" aria-label="Pilih alat latihan">
        <button
          type="button"
          role="tab"
          aria-selected={tool === "subnet"}
          className={tool === "subnet" ? "tool-tab active" : "tool-tab"}
          onClick={() => switchTool("subnet")}
        >
          IPv4 Subnet Lab
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tool === "packet"}
          className={tool === "packet" ? "tool-tab active" : "tool-tab"}
          onClick={() => switchTool("packet")}
        >
          Packet Journey
        </button>
      </div>

      {tool === "subnet" ? (
        <IPv4SubnetLab
          epoch={epoch}
          topics={topics}
          defaultTopicId={linkedTopic?.id ?? null}
        />
      ) : (
        <PacketJourneyLab
          epoch={epoch}
          topics={topics}
          defaultTopicId={linkedTopic?.id ?? null}
          initialMode={mode}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            syncUrl("packet", nextMode);
          }}
        />
      )}
    </div>
  );
}
