import type { ConceptMap } from "../../lib/learning/concept-maps";
import styles from "./concept-explorer.module.css";

const weights = [128, 64, 32, 16, 8, 4, 2, 1];

export function ConceptExplorer({ concept, value, onChange }: {
  concept: ConceptMap | "binary";
  value: number;
  onChange: (value: number) => void;
}) {
  if (concept === "binary") {
    return (
      <figure className={styles.card}>
        <figcaption>Satu oktet IPv4</figcaption>
        <p>Tekan bit untuk mengubah nilainya. Jumlahkan bobot bit yang aktif.</p>
        <div className={styles.bits}>
          {weights.map(weight => (
            <button key={weight} type="button" aria-label={`Bobot ${weight}`}
              aria-pressed={Boolean(value & weight)} onClick={() => onChange(value ^ weight)}>
              <small>{weight}</small>
              {value & weight ? 1 : 0}
            </button>
          ))}
        </div>
        <output className={styles.detail}>
          <strong>{value.toString(2).padStart(8, "0")}₂ = {value}₁₀</strong>
          {weights.filter(weight => value & weight).join(" + ") || "0"} = {value}
        </output>
      </figure>
    );
  }

  const flow = concept.kind === "flow";
  const [label, explanation] = concept.nodes[value];
  return (
    <figure className={styles.card}>
      <figcaption>{concept.title}</figcaption>
      <p>{flow ? "Pilih tahap untuk menelusuri alur." : "Pilih bagian untuk membandingkan penjelasannya."}</p>
      <div className={flow ? styles.flow : styles.compare}>
        {concept.nodes.map(([name], index) => (
          <button key={name} type="button" aria-pressed={value === index}
            onClick={() => onChange(index)}>
            <small aria-hidden="true">{flow ? index + 1 : "ABC"[index]}</small>
            {name}
          </button>
        ))}
      </div>
      <div className={styles.detail} aria-live="polite" aria-atomic="true">
        <strong>{label}</strong>
        {explanation}
      </div>
    </figure>
  );
}
