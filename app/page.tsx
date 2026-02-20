"use client";
import { useState, useRef } from "react";
import styles from "./page.module.css";

type Judgment = "Low" | "Moderate" | "Serious" | "Critical" | "No information";

interface Domain {
  domain: string;
  judgment: Judgment;
  rationale: string;
}

interface AssessmentResult {
  primary_outcome: string;
  domains: Domain[];
  overall_judgment: Judgment;
  conclusion: string;
}

const STEPS = [
  "Reading PDF and identifying primary outcome…",
  "Evaluating bias due to confounding…",
  "Assessing participant selection…",
  "Reviewing intervention classification…",
  "Analyzing deviations from intended interventions…",
  "Checking missing data…",
  "Assessing outcome measurement…",
  "Reviewing reported result selection…",
  "Synthesizing overall judgment…",
];

function judgmentClass(j: Judgment) {
  return {
    Low: styles.low,
    Moderate: styles.moderate,
    Serious: styles.serious,
    Critical: styles.critical,
    "No information": styles.noinfo,
  }[j] || styles.noinfo;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stepTimer = useRef<any>(null);

  function handleFile(f: File) {
    if (f.type !== "application/pdf") { setError("Please upload a PDF file."); return; }
    setFile(f);
    setError("");
    setResult(null);
  }

  function startSteps() {
    setStepIndex(0);
    stepTimer.current = setInterval(() => {
      setStepIndex(i => (i + 1) % STEPS.length);
    }, 3000);
  }

  function stopSteps() { clearInterval(stepTimer.current); }

  async function handleAnalyze() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    startSteps();

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const res = await fetch("/api/assess", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Assessment failed.");
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      stopSteps();
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.tag}>ROBINS-I v1 · Risk of Bias Tool</div>
        <h1 className={styles.h1}>Systematic Review <em>Agent</em></h1>
        <p className={styles.subtitle}>
          Upload a study PDF and receive a structured ROBINS-I risk of bias assessment powered by Claude AI.
        </p>
      </header>

      {!result && (
        <>
          {/* Upload zone */}
          {!file ? (
            <div
              className={`${styles.uploadZone} ${dragging ? styles.dragOver : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            >
              <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: "none" }}
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
              <div className={styles.uploadIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <h3>Drop your PDF here</h3>
              <p>or click to browse · PDF files only · max 20MB</p>
            </div>
          ) : (
            <div className={styles.fileSelected}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z"/>
              </svg>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{(file.size / 1024).toFixed(0)} KB</span>
              <button className={styles.removeFile} onClick={e => { e.stopPropagation(); reset(); }}>✕</button>
            </div>
          )}

          {error && <div className={styles.errorBox}>{error}</div>}

          <button className={styles.btn} disabled={!file || loading} onClick={handleAnalyze}>
            {loading ? (
              <>
                <span className={styles.btnSpinner}/>
                Analyzing…
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                Run ROBINS-I Assessment
              </>
            )}
          </button>

          {loading && (
            <div className={styles.loadingBox}>
              <div className={styles.spinner}/>
              <div className={styles.loadingText}>Analyzing study…</div>
              <div className={styles.loadingStep}>{STEPS[stepIndex]}</div>
            </div>
          )}
        </>
      )}

      {result && (
        <div className={styles.results}>
          <div className={styles.outcomeCard}>
            <div className={styles.outcomeLabel}>Primary Outcome Assessed</div>
            <div className={styles.outcomeText}>{result.primary_outcome}</div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ROBINS-I Domain</th>
                  <th>Judgment</th>
                  <th>Rationale & Evidence</th>
                </tr>
              </thead>
              <tbody>
                {result.domains.map((d, i) => (
                  <tr key={i}>
                    <td className={styles.domainName}>{d.domain}</td>
                    <td>
                      <span className={`${styles.badge} ${judgmentClass(d.judgment)}`}>
                        <span className={styles.badgeDot}/>
                        {d.judgment}
                      </span>
                    </td>
                    <td className={styles.rationale}>{d.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.synthesis}>
            <div className={styles.synthesisHeader}>
              <div className={styles.synthesisTitle}>Final Synthesis</div>
              <span className={`${styles.badge} ${judgmentClass(result.overall_judgment)}`} style={{ padding: "8px 16px", fontSize: "13px" }}>
                <span className={styles.badgeDot}/>
                Overall: {result.overall_judgment}
              </span>
            </div>
            <div className={styles.synthesisBody}>{result.conclusion}</div>
          </div>

          <button className={styles.resetBtn} onClick={reset}>
            ↩ Assess another study
          </button>
        </div>
      )}
    </div>
  );
}
