"use client";

import { useState } from "react";
import {
  buildSubnetCalculatorNoteDraft,
  buildSubnetExerciseNoteDraft,
  getIPv4BinaryBreakdown,
  getIPv4ContextInfo,
  parseNonNegativeIntegerInput,
  parsePrefixInput,
} from "../../lib/practice/helpers";
import {
  calculateIPv4,
  checkIPv4Exercise,
  createIPv4Exercise,
  type IPv4Exercise,
  type IPv4Result,
} from "../../lib/practice/netpath-practice-logic";
import { SavePracticeNote } from "./save-practice-note";

type TopicOption = { id: string; title: string };

const PRESETS = [
  { label: "/24 LAN", ip: "192.168.10.25", prefix: "24" },
  { label: "/26 Subnet", ip: "192.168.1.130", prefix: "26" },
  { label: "/30 Link", ip: "10.0.12.5", prefix: "30" },
  { label: "/31 P2P", ip: "192.168.1.3", prefix: "31" },
  { label: "/32 Host", ip: "192.168.1.3", prefix: "32" },
  { label: "/0 Default", ip: "192.0.2.10", prefix: "0" },
];

const INITIAL_EXERCISE: IPv4Exercise = createIPv4Exercise(() => 0.35);

type ExerciseCheckResult = ReturnType<typeof checkIPv4Exercise>;

export function IPv4SubnetLab({
  epoch,
  topics,
  defaultTopicId,
}: {
  epoch: string;
  topics: readonly TopicOption[];
  defaultTopicId: string | null;
}) {
  const [subMode, setSubMode] = useState<"calculator" | "exercise">("calculator");

  // Calculator state
  const [ipInput, setIpInput] = useState("192.168.1.130");
  const [prefixInput, setPrefixInput] = useState("26");

  let calcResult: IPv4Result | null = null;
  let calcError: string | null = null;
  try {
    if (!ipInput.trim()) {
      throw new RangeError("Masukkan alamat IPv4 terlebih dahulu (contoh: 192.168.1.130).");
    }
    const prefix = parsePrefixInput(prefixInput);
    calcResult = calculateIPv4(ipInput, prefix);
  } catch (error) {
    calcError = error instanceof Error ? error.message : "Masukan IPv4 atau prefix tidak valid.";
  }

  // Exercise state
  const [exercise, setExercise] = useState<IPv4Exercise>(INITIAL_EXERCISE);
  const [ansMask, setAnsMask] = useState("");
  const [ansNetwork, setAnsNetwork] = useState("");
  const [ansBroadcast, setAnsBroadcast] = useState("");
  const [ansFirst, setAnsFirst] = useState("");
  const [ansLast, setAnsLast] = useState("");
  const [ansUsable, setAnsUsable] = useState("");
  const [exerciseError, setExerciseError] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<ExerciseCheckResult | null>(null);

  function handleCheckExercise(event: React.FormEvent) {
    event.preventDefault();
    const usableCount = parseNonNegativeIntegerInput(ansUsable);
    if (usableCount === null) {
      setExerciseError("Jumlah host usable harus berupa bilangan bulat non-negatif (contoh: 62).");
      setCheckResult(null);
      return;
    }
    setExerciseError(null);
    const checked = checkIPv4Exercise(exercise, {
      mask: ansMask,
      network: ansNetwork,
      broadcast: ansBroadcast,
      firstUsable: ansFirst,
      lastUsable: ansLast,
      usableAddresses: usableCount,
    });
    setCheckResult(checked);
  }

  function handleNewExercise() {
    setExercise(createIPv4Exercise());
    setAnsMask("");
    setAnsNetwork("");
    setAnsBroadcast("");
    setAnsFirst("");
    setAnsLast("");
    setAnsUsable("");
    setExerciseError(null);
    setCheckResult(null);
  }

  const contextInfo = calcResult ? getIPv4ContextInfo(calcResult) : null;
  const binary = calcResult ? getIPv4BinaryBreakdown(calcResult) : null;

  return (
    <section aria-labelledby="subnet-lab-heading" className="practice-card">
      <div className="practice-card-header">
        <div>
          <h2 id="subnet-lab-heading">IPv4 Subnet Lab</h2>
          <p className="muted">
            Perhitungan lokal di browser untuk prefix /0 sampai /32 beserta mode latihan subnetting /24–/30.
          </p>
        </div>
        <div className="segmented" role="tablist" aria-label="Mode IPv4 Subnet Lab">
          <button
            type="button"
            role="tab"
            aria-selected={subMode === "calculator"}
            className={subMode === "calculator" ? "seg-btn active" : "seg-btn"}
            onClick={() => setSubMode("calculator")}
          >
            Kalkulator IPv4
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === "exercise"}
            className={subMode === "exercise" ? "seg-btn active" : "seg-btn"}
            onClick={() => setSubMode("exercise")}
          >
            Latihan Subnetting
          </button>
        </div>
      </div>

      {subMode === "calculator" ? (
        <div className="practice-section">
          <div className="preset-row" aria-label="Contoh cepat prefix">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="chip-btn"
                onClick={() => {
                  setIpInput(preset.ip);
                  setPrefixInput(preset.prefix);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="calc-inputs">
            <label className="field">
              <span>Alamat IPv4</span>
              <input
                type="text"
                inputMode="decimal"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="192.168.1.130"
                className="mono"
              />
            </label>

            <label className="field prefix-field">
              <span>Prefix (0–32)</span>
              <input
                type="text"
                inputMode="numeric"
                value={prefixInput}
                onChange={(e) => setPrefixInput(e.target.value)}
                placeholder="26"
                className="mono"
              />
            </label>
          </div>

          {calcError && (
            <div className="alert-error" role="alert">
              {calcError}
            </div>
          )}

          {calcResult && contextInfo && binary && (
            <>
              <div className="context-banner">
                <span className="badge-info">{contextInfo.badge}</span>
                <span className="mono text-sm">{calcResult.ip}/{calcResult.prefix}</span>
              </div>

              <dl className="result-grid">
                <div>
                  <dt>Subnet mask</dt>
                  <dd className="mono">{calcResult.mask}</dd>
                </div>
                <div>
                  <dt>Network address</dt>
                  <dd className="mono">{calcResult.network}</dd>
                </div>
                <div>
                  <dt>Broadcast address</dt>
                  <dd className={calcResult.broadcast ? "mono" : "muted"}>
                    {contextInfo.broadcastLabel}
                  </dd>
                </div>
                <div>
                  <dt>Alamat awal – akhir blok</dt>
                  <dd className="mono">{calcResult.network} – {calcResult.lastAddress}</dd>
                </div>
                <div>
                  <dt>Rentang host</dt>
                  <dd className="mono">{calcResult.firstUsable} – {calcResult.lastUsable}</dd>
                </div>
                <div>
                  <dt>Total alamat</dt>
                  <dd className="mono">{calcResult.totalAddresses.toLocaleString("id-ID")}</dd>
                </div>
                <div>
                  <dt>{contextInfo.hostLabel}</dt>
                  <dd className="mono">{calcResult.usableAddresses.toLocaleString("id-ID")}</dd>
                </div>
              </dl>

              <div className="binary-panel">
                <h3>Representasi biner ({binary.prefixBits} bit prefix, {binary.hostBits} bit host)</h3>
                <div className="table-scroll">
                  <table className="binary-table">
                    <thead>
                      <tr>
                        <th>Nilai</th>
                        <th>Desimal</th>
                        <th>Biner 32-bit</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Alamat IPv4</td>
                        <td className="mono">{calcResult.ip}</td>
                        <td className="mono">{binary.ipBinary}</td>
                      </tr>
                      <tr>
                        <td>Subnet mask</td>
                        <td className="mono">{calcResult.mask}</td>
                        <td className="mono">{binary.maskBinary}</td>
                      </tr>
                      <tr>
                        <td>Network</td>
                        <td className="mono">{calcResult.network}</td>
                        <td className="mono">{binary.networkBinary}</td>
                      </tr>
                      <tr>
                        <td>Alamat akhir</td>
                        <td className="mono">{calcResult.lastAddress}</td>
                        <td className="mono">{binary.lastBinary}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="explanation-box">
                <h3>Penjelasan hasil</h3>
                <p>{calcResult.explanation}</p>
                {contextInfo.extraNote && <p className="muted">{contextInfo.extraNote}</p>}
              </div>

              <SavePracticeNote
                epoch={epoch}
                topics={topics}
                defaultTopicId={defaultTopicId}
                createDraft={() => buildSubnetCalculatorNoteDraft(calcResult)}
              />
            </>
          )}
        </div>
      ) : (
        <div className="practice-section">
          <div className="exercise-banner">
            <div>
              <p className="muted text-sm">Soal subnetting IPv4 konvensional (/24–/30)</p>
              <p className="exercise-prompt mono">{exercise.ip}/{exercise.prefix}</p>
              <p className="muted text-sm">{exercise.instruction}</p>
            </div>
            <button type="button" className="btn-secondary" onClick={handleNewExercise}>
              Soal Baru
            </button>
          </div>

          <form onSubmit={handleCheckExercise} className="exercise-form">
            <div className="exercise-grid">
              <label className="field">
                <span>Subnet mask</span>
                <input
                  type="text"
                  className="mono"
                  value={ansMask}
                  onChange={(e) => setAnsMask(e.target.value)}
                  placeholder="255.255.255.192"
                />
                {checkResult && (
                  <span className={checkResult.fields.mask ? "field-ok" : "field-bad"}>
                    {checkResult.fields.mask ? "Benar" : `Seharusnya: ${checkResult.expected.mask}`}
                  </span>
                )}
              </label>

              <label className="field">
                <span>Network address</span>
                <input
                  type="text"
                  className="mono"
                  value={ansNetwork}
                  onChange={(e) => setAnsNetwork(e.target.value)}
                  placeholder="10.x.x.x"
                />
                {checkResult && (
                  <span className={checkResult.fields.network ? "field-ok" : "field-bad"}>
                    {checkResult.fields.network ? "Benar" : `Seharusnya: ${checkResult.expected.network}`}
                  </span>
                )}
              </label>

              <label className="field">
                <span>Broadcast address</span>
                <input
                  type="text"
                  className="mono"
                  value={ansBroadcast}
                  onChange={(e) => setAnsBroadcast(e.target.value)}
                  placeholder="10.x.x.x"
                />
                {checkResult && (
                  <span className={checkResult.fields.broadcast ? "field-ok" : "field-bad"}>
                    {checkResult.fields.broadcast ? "Benar" : `Seharusnya: ${checkResult.expected.broadcast}`}
                  </span>
                )}
              </label>

              <label className="field">
                <span>Host pertama</span>
                <input
                  type="text"
                  className="mono"
                  value={ansFirst}
                  onChange={(e) => setAnsFirst(e.target.value)}
                  placeholder="10.x.x.x"
                />
                {checkResult && (
                  <span className={checkResult.fields.firstUsable ? "field-ok" : "field-bad"}>
                    {checkResult.fields.firstUsable ? "Benar" : `Seharusnya: ${checkResult.expected.firstUsable}`}
                  </span>
                )}
              </label>

              <label className="field">
                <span>Host terakhir</span>
                <input
                  type="text"
                  className="mono"
                  value={ansLast}
                  onChange={(e) => setAnsLast(e.target.value)}
                  placeholder="10.x.x.x"
                />
                {checkResult && (
                  <span className={checkResult.fields.lastUsable ? "field-ok" : "field-bad"}>
                    {checkResult.fields.lastUsable ? "Benar" : `Seharusnya: ${checkResult.expected.lastUsable}`}
                  </span>
                )}
              </label>

              <label className="field">
                <span>Jumlah host usable</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="mono"
                  value={ansUsable}
                  onChange={(e) => setAnsUsable(e.target.value)}
                  placeholder="62"
                />
                {checkResult && (
                  <span className={checkResult.fields.usableAddresses ? "field-ok" : "field-bad"}>
                    {checkResult.fields.usableAddresses
                      ? "Benar"
                      : `Seharusnya: ${checkResult.expected.usableAddresses}`}
                  </span>
                )}
              </label>
            </div>

            {exerciseError && (
              <div className="alert-error" role="alert">
                {exerciseError}
              </div>
            )}

            <div className="exercise-actions">
              <button type="submit" className="btn-primary">
                Periksa Jawaban
              </button>
              <p className="muted text-sm">
                Skor tidak disimpan ke database. Fokus pada pemahaman langkah perhitungan.
              </p>
            </div>
          </form>

          {checkResult && (
            <>
              <div
                className={checkResult.correct ? "explanation-box status-pass" : "explanation-box status-review"}
                role="status"
                aria-live="polite"
              >
                <h3>
                  {checkResult.correct
                    ? "Semua jawaban tepat."
                    : "Beberapa jawaban masih perlu diperbaiki."}
                </h3>
                <ol className="steps-list">
                  {checkResult.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <SavePracticeNote
                epoch={epoch}
                topics={topics}
                defaultTopicId={defaultTopicId}
                createDraft={() => buildSubnetExerciseNoteDraft(exercise, checkResult)}
              />
            </>
          )}
        </div>
      )}
    </section>
  );
}
