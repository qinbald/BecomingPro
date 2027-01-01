import type { ReactNode } from "react";
import { renderMarkdown } from "../../lib/markdown/render";
import { Icon } from "../ui/icons";
import styles from "./lesson-flow.module.css";

type Step = { title: string; heading: ReactNode; body: ReactNode; extra?: ReactNode; wide?: boolean };

export function LessonFlow({ content, visual, practice }: {
  content: string;
  visual: ReactNode;
  practice: ReactNode;
}) {
  // Use parsed block boundaries so that headings inside code remain literal.
  const { blocks, headings } = renderMarkdown(content);
  const steps: Step[] = headings.map(({ title, offset }, index) => ({
    title,
    heading: blocks[offset],
    body: blocks.slice(offset + 1, headings[index + 1]?.offset),
    wide: /^ilustrasi\b/i.test(title),
  }));
  const intro = blocks.slice(0, headings[0]?.offset);
  if (intro.length) steps.unshift({ title: "Pengantar", heading: <h2>Pengantar</h2>, body: intro });

  if (visual) {
    const illustration = steps.find(step => step.wide);
    if (illustration) illustration.extra = visual;
    else {
      const sources = steps.findIndex(step => /^sumber\b/i.test(step.title));
      steps.splice(sources < 0 ? steps.length : sources, 0, {
        title: "Ilustrasi", heading: <h2>Ilustrasi</h2>, body: null, extra: visual, wide: true,
      });
    }
  }
  if (practice) {
    const exercise = steps.find(step => /^latihan\b/i.test(step.title));
    if (exercise) exercise.extra = practice;
    else steps.push({ title: "Latihan", heading: <h2>Latihan</h2>, body: null, extra: practice });
  }

  // Keep pairs together on each side of a full-width illustration.
  for (let start = 0; start < steps.length;) {
    let end = start;
    while (end < steps.length && !steps[end].wide) end++;
    if ((end - start) % 2) {
      const single = /^tujuan\b/i.test(steps[start].title) ? start : end - 1;
      steps[single].wide = true;
    }
    start = end + 1;
  }

  const across = new Set<number>();
  for (let index = 0; index < steps.length; index++) {
    if (!steps[index].wide && !across.has(index - 1)) across.add(index);
  }
  return (
    <ol className={styles.flow} aria-label="Urutan membaca">
      {steps.map(({ title, heading, body, wide, extra }, index) => {
        const next = steps[index + 1];
        const tone = /^(tujuan|contoh)\b/i.test(title) ? "green"
          : /^kesalahan\b/i.test(title) ? "amber" : "blue";
        return (
          <li key={index} id={`bacaan-${index + 1}`} tabIndex={-1} className={styles.step}
            data-tone={tone} data-wide={wide || undefined} data-goals={/^tujuan\b/i.test(title) || undefined}>
            <div className={styles.heading}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              {heading}
            </div>
            <div className={`safe-markdown ${styles.copy}`}>{body}</div>
            {extra}
            {next && (
              <a href={`#bacaan-${index + 2}`} className={styles.arrow} data-across={across.has(index)}
                aria-label={`Lanjut ke bagian ${index + 2} · ${next.title}`}>
                <Icon name="arrow" size={20} />
              </a>
            )}
          </li>
        );
      })}
    </ol>
  );
}
