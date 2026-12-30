"use client";

import { useState } from "react";
import type { SelfCheckItem } from "../../lib/learning/self-checks";

export function SelfCheckList({
  items,
  invalid,
}: {
  items: readonly SelfCheckItem[];
  invalid: boolean;
}) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  function toggle(index: number) {
    setRevealed((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <section aria-labelledby="self-check-heading" className="practice-card">
      <div className="practice-card-header">
        <div>
          <h2 id="self-check-heading">Self-Check Mandiri</h2>
          <p className="muted text-sm">
            Jawab terlebih dahulu secara mandiri lalu buka pembahasan. Latihan ini tidak otomatis mengubah status penguasaan atau checklist topik.
          </p>
        </div>
      </div>

      {invalid ? (
        <div className="alert-error" role="alert">
          Format data self-check pada topik ini tidak valid sehingga tidak dapat ditampilkan. Materi utama tetap dapat dibaca seperti biasa.
        </div>
      ) : items.length === 0 ? (
        <p className="muted">Belum ada pertanyaan self-check untuk topik ini.</p>
      ) : (
        <ol className="selfcheck-list">
          {items.map((item, idx) => {
            const isOpen = Boolean(revealed[idx]);
            const answerId = `selfcheck-answer-${idx}`;
            return (
              <li key={`${idx}-${item.question.slice(0, 24)}`} className="selfcheck-item">
                <p className="selfcheck-question">
                  <span className="mono">{idx + 1}.</span> {item.question}
                </p>
                <div className="selfcheck-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => toggle(idx)}
                  >
                    {isOpen ? "Sembunyikan jawaban" : "Tampilkan jawaban"}
                  </button>
                </div>
                {isOpen && (
                  <div id={answerId} className="selfcheck-answer" role="region" aria-label={`Jawaban soal ${idx + 1}`}>
                    <strong>Pembahasan:</strong> {item.answer}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
