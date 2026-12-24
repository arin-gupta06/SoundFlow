"use client";

import type { CSSProperties, FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  createDefaultIntake,
  deriveSongIdentityProfile,
  generateCompositions,
  getTemplate,
  parseStoredPublishedRelease,
  parseStoredStudioProject,
  regenerateTarget,
  SOUNDFLOW_SCHEMA_VERSION,
} from "@/lib/engine";
import type {
  CreatorIntake,
  DesignSpecification,
  Genre,
  LockKey,
  MediaAnalysis,
  Mood,
  PublishedRelease,
  StudioProject,
  StyleTrait,
  TemplateId,
} from "@/lib/engine";
import { analyzeMediaSource, createAudioCoverDataUri, filenameToTitle, formatTime, titleToSlug } from "@/lib/media/audio-analysis";
import { audioStorageUrl, storeAudioBlob } from "@/lib/media/audio-storage";
import styles from "./studio-workspace.module.css";

const STORAGE_KEY = "soundflow:studio:v1";
const PUBLISHED_PREFIX = "soundflow:published:v1:";
const MAX_AUDIO_BYTES = 50 * 1024 * 1024;

type PublicationState = {
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string | null;
  publishedSlug: string | null;
};

const EMPTY_PUBLICATION: PublicationState = {
  status: "draft",
  publishedAt: null,
  updatedAt: null,
  publishedSlug: null,
};
const MOODS: Mood[] = [
  "reflective",
  "energetic",
  "intimate",
  "tense",
  "hopeful",
  "playful",
  "dark",
  "dreamy",
  "nostalgic",
  "minimal",
];
const GENRES: Genre[] = [
  "ambient",
  "alternative",
  "cinematic",
  "electronic",
  "folk",
  "hip-hop",
  "indie",
  "jazz",
  "pop",
  "r-and-b",
  "rock",
  "singer-songwriter",
];
const STYLE_TRAITS: StyleTrait[] = [
  "atmospheric",
  "bold",
  "cinematic",
  "editorial",
  "expressive",
  "intimate",
  "minimal",
  "organic",
  "polished",
  "textural",
];
const LOCK_TARGETS: Array<{ id: LockKey; label: string }> = [
  { id: "palette", label: "Palette" },
  { id: "typography", label: "Typography" },
  { id: "layout", label: "Layout" },
  { id: "motion", label: "Motion" },
  { id: "imagery", label: "Imagery" },
];
const STEPS: Array<{ id: StudioStep; number: string; label: string; caption: string }> = [
  { id: "input", number: "01", label: "Release input", caption: "Tell the story" },
  { id: "identity", number: "02", label: "Song identity", caption: "Read the signal" },
  { id: "compose", number: "03", label: "Compose", caption: "Shape the world" },
];

type StudioStep = "input" | "identity" | "compose";
type DeviceMode = "desktop" | "tablet" | "mobile";

function createInitialProject(): StudioProject {
  const intake = createDefaultIntake();
  const identity = deriveSongIdentityProfile(intake);
  const compositions = generateCompositions(intake);

  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    projectId: intake.projectId,
    intake,
    identity,
    compositions,
    selectedSpecificationId: compositions[0]?.specificationId ?? null,
    lockedTargets: [],
  };
}

function titleCase(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function toggleArrayValue<T>(items: T[], value: T, minimum = 0): T[] {
  if (items.includes(value)) {
    return items.length > minimum ? items.filter((item) => item !== value) : items;
  }

  return [...items, value];
}

function WaveMark({ active = false }: { active?: boolean }) {
  return (
    <span className={`${styles.waveMark} ${active ? styles.waveMarkActive : ""}`} aria-hidden="true">
      <i /><i /><i /><i /><i />
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" />
    </svg>
  );
}

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      {locked ? (
        <>
          <rect x="4.5" y="8.5" width="11" height="8" rx="2" />
          <path d="M7 8.5V6a3 3 0 0 1 6 0v2.5" />
        </>
      ) : (
        <>
          <rect x="4.5" y="8.5" width="11" height="8" rx="2" />
          <path d="M7 8.5V6a3 3 0 0 1 5.8-1" />
        </>
      )}
    </svg>
  );
}

function RotateIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M15.2 6.7A6 6 0 1 0 16 12" />
      <path d="M15.2 3.5v3.2H12" />
    </svg>
  );
}

function StudioHeader({ saved }: { saved: boolean }) {
  return (
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="SoundFlow public release">
        <WaveMark />
        <span>SOUNDFLOW</span>
        <sup>®</sup>
      </a>
      <div className={styles.headerCenter} aria-hidden="true">
        <div className={styles.headerTicker}>
          <span>SONG</span><i />
          <span>IDENTITY</span><i />
          <span>COMPOSITION</span><i />
          <span>RELEASE</span><i />
          <span>SONG</span><i />
          <span>IDENTITY</span><i />
          <span>COMPOSITION</span><i />
          <span>RELEASE</span><i />
        </div>
      </div>
      <div className={styles.headerRight}>
        <span className={styles.saveState}>
          <i className={saved ? styles.saved : styles.unsaved} aria-hidden="true" />
          {saved ? "Saved locally" : "Saving"}
        </span>
        <a className={styles.publicLink} href="/">
          Public release <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}

function StepRail({ step, onStep }: { step: StudioStep; onStep: (step: StudioStep) => void }) {
  const activeIndex = STEPS.findIndex((item) => item.id === step);

  return (
    <aside className={styles.stepRail}>
      <div className={styles.railLabel}>CREATE / SESSION 001</div>
      <nav aria-label="Studio workflow">
        {STEPS.map((item, index) => {
          const active = item.id === step;
          const complete = index < activeIndex;
          return (
            <button
              type="button"
              key={item.id}
              className={`${styles.railStep} ${active ? styles.railStepActive : ""}`}
              onClick={() => onStep(item.id)}
              aria-current={active ? "step" : undefined}
            >
              <span className={styles.railNumber}>{complete ? "✓" : item.number}</span>
              <span className={styles.railCopy}>
                <strong>{item.label}</strong>
                <small>{item.caption}</small>
              </span>
            </button>
          );
        })}
      </nav>
      <div className={styles.railProgress} aria-hidden="true">
        <span style={{ width: `${((activeIndex + 1) / STEPS.length) * 100}%` }} />
      </div>
      <div className={styles.railNote}>
        <span>ABOUT THIS PROTOTYPE</span>
        <p>Structured signals become a song identity. The engine composes six visual worlds from the same input.</p>
      </div>
      <a className={styles.railFooter} href="/" aria-label="View public release">
        <WaveMark active />
        <span>View the public release</span>
        <b aria-hidden="true">↗</b>
      </a>
    </aside>
  );
}

function Field({ label, hint, children, wide = false }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`${styles.field} ${wide ? styles.fieldWide : ""}`}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: T[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <fieldset className={styles.chipGroup}>
      <legend>{label}</legend>
      <div className={styles.chips}>
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              type="button"
              key={option}
              className={active ? styles.activeChip : styles.chip}
              onClick={() => onToggle(option)}
              aria-pressed={active}
            >
              {titleCase(option)}
              <span aria-hidden="true">{active ? "×" : "+"}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function SectionIntro({ index, title, italic, description }: { index: string; title: string; italic: string; description: string }) {
  return (
    <div className={styles.sectionIntro}>
      <div>
        <span className={styles.sectionIndex}>{index}</span>
        <h1>{title}<br /><em>{italic}</em></h1>
      </div>
      <p>{description}</p>
    </div>
  );
}

function MediaSourceCard({
  projectId,
  intake,
  onIngest,
}: {
  projectId: string;
  intake: CreatorIntake;
  onIngest: (input: {
    media: CreatorIntake["media"];
    source: MediaAnalysis["source"];
    file?: File;
  }) => Promise<void>;
}) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const analysis = intake.mediaAnalysis;
  const media = intake.media;
  const sourceLabel = analysis?.source === "upload"
    ? "Uploaded file"
    : analysis?.source === "url"
      ? "Direct audio URL"
      : "Demo audio";
  const fileName = media.type === "audio"
    ? media.fileName ?? media.title
    : media.title;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");

    if (file.size > MAX_AUDIO_BYTES) {
      setError("Audio must be 50 MB or smaller for this browser prototype.");
      return;
    }

    const extensionOk = /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);
    if (!file.type.startsWith("audio/") && !extensionOk) {
      setError("Choose an MP3, WAV, M4A, AAC, OGG, or FLAC audio file.");
      return;
    }

    setBusy(true);
    try {
      await storeAudioBlob(projectId, file);
      await onIngest({
        media: {
          type: "audio",
          src: audioStorageUrl(projectId),
          title: file.name.replace(/\.[^.]+$/, ""),
          fileName: file.name,
          mimeType: file.type || "audio/*",
          sizeBytes: file.size,
        },
        source: "upload",
        file,
      });
    } catch {
      setError("The file could not be stored in this browser. Try a smaller file or a direct URL.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUrl(event: FormEvent) {
    event.preventDefault();
    setError("");
    const value = url.trim();

    if (!value) {
      setError("Paste a direct audio URL first.");
      return;
    }

    try {
      const parsed = new URL(value, window.location.origin);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported protocol");
      const pathName = parsed.pathname.split("/").pop() || "Remote audio";
      setBusy(true);
      await onIngest({
        media: {
          type: "audio",
          src: value,
          title: decodeURIComponent(pathName).replace(/\.[^.]+$/, ""),
          fileName: decodeURIComponent(pathName),
        },
        source: "url",
      });
      setUrl("");
    } catch {
      setError("Use a valid direct audio URL beginning with http:// or https://.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${styles.bentoCard} ${styles.sourceCard}`}>
      <div className={styles.cardHeader}>
        <span>B / Song source</span>
        <i>{busy || analysis?.status === "analyzing" ? "ANALYSING" : "AUDIO INPUT"}</i>
      </div>
      <div className={styles.sourceGrid}>
        <div className={styles.sourceMain}>
          <div className={styles.sourceStatus}>
            <WaveMark active={analysis?.status === "ready"} />
            <div>
              <strong>{fileName}</strong>
              <span>{sourceLabel} · {analysis?.message ?? "Ready for analysis"}</span>
            </div>
          </div>
          {analysis ? (
            <dl className={styles.mediaFacts}>
              <div><dt>Duration</dt><dd>{analysis.durationSeconds ? formatTime(analysis.durationSeconds) : "—"}</dd></div>
              <div><dt>Sample rate</dt><dd>{analysis.sampleRate ? `${analysis.sampleRate.toLocaleString()} Hz` : "—"}</dd></div>
              <div><dt>Channels</dt><dd>{analysis.channels ?? "—"}</dd></div>
              <div><dt>RMS</dt><dd>{analysis.rms !== null ? analysis.rms.toFixed(4) : "—"}</dd></div>
              <div><dt>Measured energy</dt><dd>{analysis.measuredEnergy !== null ? `${Math.round(analysis.measuredEnergy * 100)}%` : "Not available"}</dd></div>
              <div><dt>Brightness</dt><dd>{analysis.brightness !== null ? `${Math.round(analysis.brightness * 100)}%` : "—"}</dd></div>
              <div><dt>Rhythm density</dt><dd>{analysis.rhythmDensity !== null ? `${Math.round(analysis.rhythmDensity * 100)}%` : "—"}</dd></div>
              <div><dt>Dynamic range</dt><dd>{analysis.dynamicRange !== null ? `${Math.round(analysis.dynamicRange * 100)}%` : "—"}</dd></div>
              <div><dt>Status</dt><dd>{analysis.status.replace("-", " ")}</dd></div>
            </dl>
          ) : null}
        </div>

        <div className={styles.sourceInputs}>
          <label className={styles.uploadButton}>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac"
              onChange={(event) => {
                void handleFile(event.target.files?.[0]);
                event.currentTarget.value = "";
              }}
              disabled={busy}
            />
            <span aria-hidden="true">↑</span>
            <strong>Upload song</strong>
            <small>Stored in this browser</small>
          </label>
          <form className={styles.urlForm} onSubmit={handleUrl}>
            <label htmlFor="song-url">or paste a direct audio URL</label>
            <div>
              <input
                id="song-url"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com/track.mp3"
                disabled={busy}
              />
              <button type="submit" disabled={busy}>Load</button>
            </div>
          </form>
          <button
            type="button"
            className={styles.demoButton}
            onClick={() => {
              const demo = createDefaultIntake();
              void onIngest({ media: demo.media, source: "demo" });
            }}
            disabled={busy}
          >
            Use built-in demo audio
          </button>
        </div>
      </div>
      {error ? <p className={styles.sourceError} role="alert">{error}</p> : null}
      <p className={styles.sourceNote}>
        Upload or direct URL. Spotify, YouTube, and Apple Music page links are destinations, not analysable audio files.
      </p>
    </section>
  );
}

function IntakeStep({
  intake,
  titleEditedManually,
  onChange,
  onManualTitleEdit,
  onUseSongTitle,
  onGenerate,
  onIngest,
}: {
  intake: CreatorIntake;
  titleEditedManually: boolean;
  onChange: (next: CreatorIntake) => void;
  onManualTitleEdit: () => void;
  onUseSongTitle: () => void;
  onGenerate: () => void;
  onIngest: (input: {
    media: CreatorIntake["media"];
    source: MediaAnalysis["source"];
    file?: File;
  }) => Promise<void>;
}) {
  const canGenerate = intake.title.trim().length > 0 && intake.creator.trim().length > 0;
  const analyzing = intake.mediaAnalysis?.status === "analyzing";
  const songDerivedTitle = intake.media.type === "audio"
    ? filenameToTitle(intake.media.fileName ?? intake.media.title)
    : intake.media.title;
  const showUseSongTitle = titleEditedManually || (
    intake.mediaAnalysis?.source === "upload" && songDerivedTitle !== intake.title
  );

  function patch(next: Partial<CreatorIntake>) {
    onChange({ ...intake, ...next });
  }

  return (
    <section className={styles.stepContent} aria-labelledby="input-title">
      <SectionIntro
        index="01 / RELEASE INPUT"
        title="Make the release"
        italic="feel like the song."
        description="Start with meaning, not a template. Shape the raw material and SoundFlow will translate it into a visual identity."
      />

      <div className={styles.bentoGrid}>
        <section className={`${styles.bentoCard} ${styles.identityCard}`}>
          <div className={styles.cardHeader}>
            <span>A / Release identity</span>
            <i>*</i>
          </div>
          <div className={styles.titleFields}>
            <Field label="Release title">
              <input
                className={styles.titleInput}
                value={intake.title}
                onChange={(event) => {
                  onManualTitleEdit();
                  patch({
                    title: event.target.value,
                    slug: titleToSlug(event.target.value),
                  });
                }}
                placeholder="Untitled release"
                required
              />
              {showUseSongTitle ? (
                <button
                  type="button"
                  className={styles.demoButton}
                  onClick={onUseSongTitle}
                  style={{ marginTop: "6px", width: "fit-content" }}
                >
                  Use song title ({songDerivedTitle})
                </button>
              ) : null}
            </Field>
            <Field label="Artist name">
              <input
                value={intake.creator}
                onChange={(event) => patch({ creator: event.target.value })}
                placeholder="Artist name"
                required
              />
            </Field>
            <Field label="Format">
              <select
                value={intake.releaseType}
                onChange={(event) => patch({ releaseType: event.target.value as CreatorIntake["releaseType"] })}
              >
                <option value="music">Music</option>
                <option value="short-film">Short film</option>
                <option value="music-video">Music video</option>
                <option value="trailer">Trailer</option>
                <option value="other">Other</option>
              </select>
            </Field>
          </div>
          <Field label="One-line description" hint={`${intake.description.length}/220 characters`}>
            <textarea
              value={intake.description}
              maxLength={220}
              rows={3}
              onChange={(event) => patch({ description: event.target.value })}
            />
          </Field>
          <Field label="Creative direction" hint="Imagery, mood, references, or things to avoid.">
            <textarea
              value={intake.synopsis}
              maxLength={320}
              rows={3}
              onChange={(event) => patch({ synopsis: event.target.value })}
            />
          </Field>
        </section>

        <MediaSourceCard
          projectId={intake.projectId}
          intake={intake}
          onIngest={onIngest}
        />

        <section className={`${styles.bentoCard} ${styles.artworkCard}`}>
          <div className={styles.cardHeader}>
            <span>C / Visual anchor</span>
            <i>↗</i>
          </div>
          <div
            className={styles.artworkPreview}
            style={{ backgroundImage: `url("${intake.cover.src}")` }}
            role="img"
            aria-label={intake.cover.alt}
          >
            <span className={styles.artworkBadge}>ANALYSED · SIMULATED</span>
            <span className={styles.artworkCorner} aria-hidden="true">⌖</span>
          </div>
          <Field label="Prototype artwork">
            <select
              value={intake.cover.src}
              onChange={(event) => patch({ cover: { ...intake.cover, src: event.target.value } })}
            >
              <option value="/images/midnight-echoes-cover.svg">Midnight Echoes cover</option>
              <option value="/images/midnight-landscape.svg">Moonlit landscape</option>
            </select>
          </Field>
          <div className={styles.assetMeta}>
            <div><span>Source</span><strong>Registry</strong></div>
            <div><span>Rights</span><strong>Demo asset</strong></div>
          </div>
        </section>

        <section className={`${styles.bentoCard} ${styles.signalCard}`}>
          <div className={styles.cardHeader}>
            <span>D / Creative signals</span>
            <i>{intake.moods.length + intake.genres.length + intake.styleTraits.length} selected</i>
          </div>
          <ChipGroup label="Mood" options={MOODS} selected={intake.moods} onToggle={(value) => patch({ moods: toggleArrayValue(intake.moods, value, 1) })} />
          <ChipGroup label="Genre" options={GENRES} selected={intake.genres} onToggle={(value) => patch({ genres: toggleArrayValue(intake.genres, value, 1) })} />
          <ChipGroup label="Visual language" options={STYLE_TRAITS} selected={intake.styleTraits} onToggle={(value) => patch({ styleTraits: toggleArrayValue(intake.styleTraits, value, 1) })} />
        </section>

        <section className={`${styles.bentoCard} ${styles.energyCard}`}>
          <div className={styles.cardHeader}>
            <span>E / Energy & motion</span>
            <i>LIVE</i>
          </div>
          <div className={styles.energyReadout}>
            <strong>{Math.round(intake.energy * 100)}</strong>
            <div>
              <span>ENERGY</span>
              <div className={styles.energyBars} aria-hidden="true">
                {Array.from({ length: 18 }, (_, index) => (
                  <i
                    key={index}
                    className={index / 18 < intake.energy ? styles.energyBarOn : undefined}
                    style={{ height: `${22 + ((index * 17) % 68)}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
          <input
            className={styles.energyRange}
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={intake.energy}
            onChange={(event) => patch({ energy: Number(event.target.value) })}
            aria-label="Release energy"
          />
          <div className={styles.rangeLabels} aria-hidden="true"><span>Still</span><span>Balanced</span><span>Intense</span></div>
          <div className={styles.energyOptions}>
            <Field label="Motion preference">
              <select
                value={intake.preferences.motionIntensity}
                onChange={(event) => patch({ preferences: { ...intake.preferences, motionIntensity: event.target.value as CreatorIntake["preferences"]["motionIntensity"] } })}
              >
                <option value="none">Still</option>
                <option value="subtle">Subtle</option>
                <option value="moderate">Moderate</option>
              </select>
            </Field>
            <Field label="Signal color">
              <div className={styles.colorInput}>
                <input
                  type="color"
                  value={intake.preferences.accentColor ?? "#FF4D00"}
                  onChange={(event) => patch({ preferences: { ...intake.preferences, accentColor: event.target.value.toUpperCase() } })}
                  aria-label="Accent color"
                />
                <span>{intake.preferences.accentColor ?? "Automatic"}</span>
              </div>
            </Field>
          </div>
        </section>
      </div>

      <div className={styles.actionBar}>
        <p><span aria-hidden="true" /> Local-only prototype. Nothing leaves your browser.</p>
        <button type="button" className={styles.primaryAction} onClick={onGenerate} disabled={!canGenerate || analyzing}>
          {analyzing ? "Analysing audio…" : "Analyse release"} <ArrowIcon />
        </button>
      </div>
    </section>
  );
}

function IdentityStep({ project, onContinue }: { project: StudioProject; onContinue: () => void }) {
  const profile = project.identity;
  const strongest = project.compositions[0];
  const energyAngle = Math.round(profile.energy * 360);

  return (
    <section className={styles.stepContent} aria-labelledby="identity-title">
      <SectionIntro
        index="02 / SONG IDENTITY"
        title="The song, translated"
        italic="into design signals."
        description="The profile is a structured bridge between meaning and composition. Every value has provenance; none is a hidden prompt."
      />

      <div className={styles.labPanel}>
        <div className={styles.labTopline}>
          <span><WaveMark active /> SONGFLOW / SIGNAL LAB</span>
          <span>PROFILE v{profile.schemaVersion} · {profile.confidence.level.toUpperCase()} CONFIDENCE</span>
        </div>
        <div className={styles.labHero}>
          <div className={styles.moodReadout}>
            <span>PRIMARY EMOTIONAL SIGNAL</span>
            <h2>{titleCase(profile.primaryMood)}</h2>
            <p>{profile.secondaryMoods.map(titleCase).join(" · ") || "A singular emotional direction"}</p>
          </div>
          <div className={styles.energyDial} style={{ "--energy-angle": `${energyAngle}deg` } as CSSProperties}>
            <div>
              <strong>{Math.round(profile.energy * 100)}</strong>
              <span>ENERGY</span>
            </div>
          </div>
        </div>
        <div className={styles.labGrid}>
          <div className={styles.labCell}>
            <span>MUSICAL IDENTITY</span>
            <div>{profile.genres.map((item) => <i key={item}>{titleCase(item)}</i>)}</div>
          </div>
          <div className={styles.labCell}>
            <span>VISUAL LANGUAGE</span>
            <div>{profile.styleTraits.map((item) => <i key={item}>{titleCase(item)}</i>)}</div>
          </div>
          <div className={styles.labCell}>
            <span>SEMANTIC CUES</span>
            <div>{profile.keywords.map((item) => <i key={item}>{titleCase(item)}</i>)}</div>
          </div>
        </div>
        <div className={styles.labFooter}>
          <div><span>SOURCE</span><strong>{profile.provenance.source === "audio-features" ? "Audio features" : "Creator intake"}</strong></div>
          <div><span>METHOD</span><strong>{profile.provenance.method}</strong></div>
          <div><span>AUDIO EVIDENCE</span><strong>{project.intake.mediaAnalysis?.status === "ready" ? "Waveform measured" : project.intake.mediaAnalysis?.status === "metadata-only" ? "Metadata only" : "Not measured"}</strong></div>
          <div><span>TOP CANDIDATE</span><strong>{strongest ? getTemplate(strongest.templateId).label : "None"}</strong></div>
          <p>{profile.confidence.explanation}</p>
        </div>
      </div>

      <div className={styles.scoreSection}>
        <div className={styles.scoreIntro}>
          <span className={styles.sectionIndex}>RANKED / 06 CANDIDATES</span>
          <h2>Same song.<br /><em>Six different worlds.</em></h2>
        </div>
        <div className={styles.scoreCards}>
          {project.compositions.map((specification) => {
            const template = getTemplate(specification.templateId);
            return (
              <article key={specification.specificationId} className={styles.scoreCard}>
                <div className={styles.scoreCardTop}>
                  <span>0{specification.rank}</span>
                  <i>{specification.score.total}<small>/100</small></i>
                </div>
                <div className={styles.scoreLine}><span style={{ width: `${Math.min(100, specification.score.total)}%` }} /></div>
                <h3>{template.label}</h3>
                <p>{template.summary}</p>
                <dl>
                  <div><dt>Song</dt><dd>{specification.score.songAlignment}</dd></div>
                  <div><dt>Artist</dt><dd>{specification.score.artistPreference}</dd></div>
                  <div><dt>Fit</dt><dd>{specification.score.compatibility}</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
      </div>

      <div className={styles.actionBar}>
        <p><span aria-hidden="true" /> Deterministic output. Same input, same directions.</p>
        <button type="button" className={styles.primaryAction} onClick={onContinue}>
          Enter composition <ArrowIcon />
        </button>
      </div>
    </section>
  );
}

function CompositionPreview({ specification, device }: { specification: DesignSpecification; device: DeviceMode }) {
  const palette = specification.tokens.palette;
  const template = getTemplate(specification.templateId);
  const previewStyle = {
    "--preview-bg": palette.background,
    "--preview-surface": palette.surface,
    "--preview-text": palette.text,
    "--preview-muted": palette.mutedText,
    "--preview-accent": palette.accent,
    "--preview-border": palette.border,
    "--preview-motion": `${specification.motion.durationMs}ms`,
    backgroundImage: `url("${specification.templateId === "cinematic-landscape" ? "/images/midnight-landscape.svg" : specification.content.cover.src}")`,
  } as CSSProperties;

  return (
    <div className={`${styles.deviceFrame} ${styles[device]}`}>
      <div
        className={`${styles.previewPage} ${styles[`template_${specification.templateId.replaceAll("-", "_")}`]}`}
        style={previewStyle}
        data-motion={specification.motion.preset}
        data-treatment={specification.imagery.treatment}
        data-typography={specification.typography.preset}
        data-layout={specification.layout.variant}
        data-density={specification.layout.contentDensity}
      >
        <div className={styles.previewShade} />
        <header className={styles.previewHeader}>
          <span><WaveMark /> SoundFlow</span>
          <nav aria-label="Preview navigation"><i>Listen</i><i>Story</i><i>Credits</i></nav>
        </header>
        <main className={styles.previewHero}>
          <div className={styles.previewCopy}>
            <span className={styles.previewEyebrow}>{specification.content.releaseTypeLabel} / {template.label}</span>
            <h2>{specification.content.title}</h2>
            <p className={styles.previewCreator}>by {specification.content.creator}</p>
            <p className={styles.previewDescription}>{specification.content.description}</p>
            <div className={styles.previewActions}>
              <button type="button"><span aria-hidden="true">▶</span> Listen now</button>
              <span>{specification.content.moods.slice(0, 2).map(titleCase).join(" · ")}</span>
            </div>
          </div>
          <div className={styles.previewArtWrap}>
            <div className={styles.previewMotif} aria-hidden="true"><i /><i /><i /></div>
            <div
              className={styles.previewArt}
              style={{ backgroundImage: `url("${specification.content.cover.src}")` }}
              role="img"
              aria-label={specification.content.cover.alt}
            />
          </div>
        </main>
        <div className={styles.previewPlayer}>
          <button type="button" aria-label={`Play ${specification.content.title}`}>▶</button>
          <div><strong>{specification.content.title}</strong><span>{specification.content.creator}</span></div>
          <i><span /></i>
          <small>0:00</small>
        </div>
      </div>
    </div>
  );
}

function DirectionCard({
  specification,
  selected,
  onSelect,
}: {
  specification: DesignSpecification;
  selected: boolean;
  onSelect: () => void;
}) {
  const template = getTemplate(specification.templateId);
  const palette = specification.tokens.palette;
  const previewClass = styles[`direction_${specification.templateId.replaceAll("-", "_")}`];

  return (
    <button
      type="button"
      className={`${styles.directionCard} ${selected ? styles.directionSelected : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <div className={styles.directionPreview} style={{ background: palette.background }}>
        <span className={styles.directionIndex}>0{specification.rank}</span>
        <div className={`${styles.directionArt} ${previewClass}`}>
          <i style={{ background: palette.accent }} />
          <b style={{ background: palette.surface }} />
        </div>
        <strong>Aa</strong>
        <span className={styles.directionScore}>{specification.score.total}</span>
      </div>
      <div className={styles.directionInfo}>
        <div>
          <h3>{template.label}</h3>
          <p>{template.summary}</p>
        </div>
        <span>{selected ? "Selected" : "Select"} <b aria-hidden="true">↗</b></span>
      </div>
    </button>
  );
}

function PublishPanel({
  project,
  specification,
  publication,
  onPublish,
  onUnpublish,
}: {
  project: StudioProject;
  specification: DesignSpecification;
  publication: PublicationState;
  onPublish: () => void;
  onUnpublish: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const published = publication.status === "published";
  const path = `/release/${published && publication.publishedSlug ? publication.publishedSlug : project.intake.slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={styles.publishPanel} aria-labelledby="publish-title">
      <div className={styles.publishIntro}>
        <span className={styles.sectionIndex}>RELEASE CONTROL / {published ? "LIVE" : "DRAFT"}</span>
        <h2 id="publish-title">{published ? "Your release is out." : "Make it real."}</h2>
        <p>
          {published
            ? "This page is published in this browser. Update it after changing the composition, or open it to check the final experience."
            : "Publish the selected composition as a release page. This prototype publishes locally because there is no backend connected yet."}
        </p>
      </div>
      <div className={styles.publishCard}>
        <div className={styles.publishIdentity}>
          <div className={styles.publishCover} style={{ backgroundImage: `url("${specification.content.cover.src}")` }} aria-hidden="true" />
          <div>
            <span>{published ? "Published composition" : "Selected composition"}</span>
            <strong>{project.intake.title}</strong>
            <small>{project.intake.creator} · {getTemplate(specification.templateId).label}</small>
          </div>
        </div>
        <div className={styles.publishUrl}>
          <span>{published ? "RELEASE URL" : "WILL PUBLISH TO"}</span>
          <code>{path}</code>
        </div>
        <div className={styles.publishActions}>
          <button type="button" className={styles.publishButton} onClick={onPublish}>
            {published ? "Update release" : "Publish release"} <ArrowIcon />
          </button>
          {published ? (
            <>
              <a href={path} target="_blank" rel="noreferrer">Open release <span aria-hidden="true">↗</span></a>
              <button type="button" onClick={copyLink}>{copied ? "Copied" : "Copy link"}</button>
              <button type="button" className={styles.unpublishButton} onClick={onUnpublish}>Unpublish</button>
            </>
          ) : null}
        </div>
        <p className={styles.publishNote}>
          Local prototype: this URL works in the current browser only. Public sharing needs server-side publishing and storage.
        </p>
      </div>
    </section>
  );
}

function ComposerStep({
  project,
  device,
  onDevice,
  onSelect,
  onToggleLock,
  onRegenerate,
  onOpenPreview,
  publication,
  onPublish,
  onUnpublish,
}: {
  project: StudioProject;
  device: DeviceMode;
  onDevice: (device: DeviceMode) => void;
  onSelect: (id: string) => void;
  onToggleLock: (target: LockKey) => void;
  onRegenerate: (target: LockKey) => void;
  onOpenPreview: () => void;
  publication: PublicationState;
  onPublish: () => void;
  onUnpublish: () => void;
}) {
  const selected = project.compositions.find((item) => item.specificationId === project.selectedSpecificationId)
    ?? project.compositions[0];

  if (!selected) {
    return <p>No composition has been generated.</p>;
  }

  return (
    <section className={styles.stepContent} aria-labelledby="compose-title">
      <SectionIntro
        index="03 / COMPOSITION"
        title="Choose a world."
        italic="Keep what matters."
        description="Six complete directions, each with its own structure, type, palette, imagery, and motion. Lock the pieces you love and regenerate the rest."
      />

      <div className={styles.directionGrid}>
        {project.compositions.map((specification) => (
          <DirectionCard
            key={specification.specificationId}
            specification={specification}
            selected={selected.specificationId === specification.specificationId}
            onSelect={() => onSelect(specification.specificationId)}
          />
        ))}
      </div>

      <div className={styles.composer}>
        <aside className={styles.controlPanel}>
          <div className={styles.controlHeader}>
            <span>ELEMENT CONTROL</span>
            <strong>{getTemplate(selected.templateId).label}</strong>
          </div>
          <div className={styles.targetList}>
            {LOCK_TARGETS.map((target, index) => {
              const locked = project.lockedTargets.includes(target.id);
              const value = target.id === "palette"
                ? selected.tokens.palette.accent
                : target.id === "typography"
                  ? selected.typography.preset
                  : target.id === "layout"
                    ? selected.layout.variant
                    : target.id === "motion"
                      ? selected.motion.preset
                      : selected.imagery.treatment;

              return (
                <div className={styles.targetRow} key={target.id}>
                  <span className={styles.targetIndex}>0{index + 1}</span>
                  <div className={styles.targetInfo}>
                    <strong>{target.label}</strong>
                    <span>{titleCase(value)}</span>
                  </div>
                  <button
                    type="button"
                    className={locked ? styles.lockedButton : styles.lockButton}
                    onClick={() => onToggleLock(target.id)}
                    aria-label={`${locked ? "Unlock" : "Lock"} ${target.label}`}
                    aria-pressed={locked}
                  >
                    <LockIcon locked={locked} />
                  </button>
                  <button
                    type="button"
                    className={styles.regenerateButton}
                    onClick={() => onRegenerate(target.id)}
                    disabled={locked}
                    aria-label={`Regenerate ${target.label}`}
                  >
                    <RotateIcon />
                  </button>
                </div>
              );
            })}
          </div>
          <div className={styles.rationale}>
            <span>WHY THIS DIRECTION</span>
            {selected.explanation.map((line) => <p key={line}>{line}</p>)}
          </div>
        </aside>

        <div className={styles.stage}>
          <div className={styles.stageToolbar}>
            <div className={styles.stageMeta}>
              <span>LIVE COMPOSITION</span>
              <strong>{device === "desktop" ? "1440" : device === "tablet" ? "768" : "390"} PX</strong>
            </div>
            <div className={styles.stageActions}>
              <div className={styles.deviceSwitch}>
                {(["desktop", "tablet", "mobile"] as DeviceMode[]).map((mode) => (
                  <button
                    type="button"
                    key={mode}
                    className={device === mode ? styles.activeDevice : undefined}
                    onClick={() => onDevice(mode)}
                    aria-pressed={device === mode}
                  >
                    {titleCase(mode)}
                  </button>
                ))}
              </div>
              <button type="button" className={styles.openPreview} onClick={onOpenPreview}>
                Open full preview <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
          <div className={styles.stageCanvas}>
            <div className={styles.stageGrid} aria-hidden="true" />
            <CompositionPreview specification={selected} device={device} />
          </div>
          <div className={styles.specStrip}>
            <div><span>SPECIFICATION</span><strong>{selected.specificationId}</strong></div>
            <div><span>ENGINE</span><strong>v{selected.generation.engineVersion}</strong></div>
            <div><span>SEED</span><strong>{selected.generation.deterministicSeed}</strong></div>
            <div><span>MOBILE STRATEGY</span><strong>{titleCase(selected.responsive.mobileStrategy)}</strong></div>
          </div>
        </div>
      </div>

      <PublishPanel
        project={project}
        specification={selected}
        publication={publication}
        onPublish={onPublish}
        onUnpublish={onUnpublish}
      />
    </section>
  );
}

export function StudioWorkspace() {
  const [project, setProject] = useState<StudioProject>(createInitialProject);
  const [step, setStep] = useState<StudioStep>("input");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [hydrated, setHydrated] = useState(false);
  const [saved, setSaved] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [titleEditedManually, setTitleEditedManually] = useState(false);
  const [publication, setPublication] = useState<PublicationState>(EMPTY_PUBLICATION);

  useEffect(() => {
    try {
      const serialized = window.localStorage.getItem(STORAGE_KEY);
      if (serialized) {
        const parsed = parseStoredStudioProject(serialized);
        if (parsed.valid) setProject(parsed.value);
      }
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setSaved(false);
    const timeout = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }, 240);

    return () => window.clearTimeout(timeout);
  }, [hydrated, project]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serialized = window.localStorage.getItem(`soundflow:publication-state:v1:${project.projectId}`);
      if (!serialized) {
        setPublication(EMPTY_PUBLICATION);
        return;
      }
      const parsed = JSON.parse(serialized) as Partial<PublicationState>;
      if (
        (parsed.status === "draft" || parsed.status === "published") &&
        (typeof parsed.publishedAt === "string" || parsed.publishedAt === null)
      ) {
        setPublication({
          status: parsed.status,
          publishedAt: parsed.publishedAt ?? null,
          updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
          publishedSlug: typeof parsed.publishedSlug === "string" ? parsed.publishedSlug : null,
        });
      } else {
        setPublication(EMPTY_PUBLICATION);
      }
    } catch {
      setPublication(EMPTY_PUBLICATION);
    }
  }, [hydrated, project.projectId]);

  const selected = useMemo(
    () => project.compositions.find((item) => item.specificationId === project.selectedSpecificationId) ?? project.compositions[0],
    [project],
  );

  function updateIntake(intake: CreatorIntake) {
    setDirty(true);
    setProject((current) => ({ ...current, projectId: intake.projectId, intake }));
  }

  function useSongTitle() {
    if (project.intake.media.type !== "audio") return;
    const songTitle = filenameToTitle(project.intake.media.fileName ?? project.intake.media.title);
    const songSlug = titleToSlug(songTitle);
    const nextIntake: CreatorIntake = {
      ...project.intake,
      title: songTitle,
      slug: songSlug,
    };
    const identity = deriveSongIdentityProfile(nextIntake);
    const compositions = generateCompositions(nextIntake);
    setTitleEditedManually(false);
    setDirty(false);
    setProject((current) => ({
      ...current,
      intake: nextIntake,
      identity,
      compositions,
      selectedSpecificationId: compositions[0]?.specificationId ?? null,
    }));
  }

  async function ingestMedia({
    media,
    source,
    file,
  }: {
    media: CreatorIntake["media"];
    source: MediaAnalysis["source"];
    file?: File;
  }) {
    if (media.type !== "audio") return;

    const songTitle = filenameToTitle(media.fileName ?? media.title);
    const songSlug = titleToSlug(songTitle);
    const pending: MediaAnalysis = {
      source,
      status: "analyzing",
      durationSeconds: null,
      sampleRate: null,
      channels: null,
      rms: null,
      measuredEnergy: null,
      brightness: null,
      rhythmDensity: null,
      dynamicRange: null,
      message: "Decoding audio and extracting energy…",
    };

    setDirty(true);
    setProject((current) => ({
      ...current,
      intake: {
        ...current.intake,
        title: titleEditedManually ? current.intake.title : songTitle,
        slug: titleEditedManually ? current.intake.slug : songSlug,
        media,
        mediaAnalysis: pending,
      },
    }));

    const analysis = await analyzeMediaSource({ src: media.src, source, file });
    let updatedProject: StudioProject | null = null;
    setProject((current) => {
      if (current.intake.media.type !== "audio" || current.intake.media.src !== media.src) {
        return current;
      }
      const resolvedTitle = titleEditedManually ? current.intake.title : songTitle;
      const resolvedSlug = titleEditedManually ? current.intake.slug : songSlug;
      const baseIntake: CreatorIntake = {
        ...current.intake,
        title: resolvedTitle,
        slug: resolvedSlug,
        mediaAnalysis: analysis,
        energy: analysis.measuredEnergy ?? current.intake.energy,
      };
      const inferredIdentity = deriveSongIdentityProfile(baseIntake);
      const isDefaultCover = current.intake.cover.src.startsWith("/images/midnight-echoes")
        || current.intake.cover.src.startsWith("data:image/svg+xml");
      const nextCover = isDefaultCover && analysis.status === "ready"
        ? {
            src: createAudioCoverDataUri({
              title: resolvedTitle,
              creator: current.intake.creator,
              energy: analysis.measuredEnergy ?? 0.4,
              brightness: analysis.brightness ?? 0.45,
              rhythmDensity: analysis.rhythmDensity ?? 0.45,
              dynamicRange: analysis.dynamicRange ?? 0.45,
            }),
            alt: `${resolvedTitle} generated cover artwork driven by audio features`,
          }
        : current.intake.cover;
      const isDefaultDesc = current.intake.description.startsWith("A journey through silence and thoughts");
      const nextDescription = isDefaultDesc && analysis.status === "ready"
        ? `A ${inferredIdentity.primaryMood} ${inferredIdentity.primaryGenre} release shaped by ${Math.round((analysis.measuredEnergy ?? 0.4) * 100)}% energy and ${Math.round((analysis.rhythmDensity ?? 0.4) * 100)}% rhythmic pulse.`
        : current.intake.description;
      const nextIntake: CreatorIntake = {
        ...baseIntake,
        cover: nextCover,
        description: nextDescription,
        moods: analysis.status === "ready"
          ? [inferredIdentity.primaryMood, ...inferredIdentity.secondaryMoods.slice(0, 1)]
          : current.intake.moods,
        genres: analysis.status === "ready"
          ? inferredIdentity.genres.slice(0, 2)
          : current.intake.genres,
        styleTraits: analysis.status === "ready"
          ? inferredIdentity.styleTraits.slice(0, 3)
          : current.intake.styleTraits,
      };
      const identity = deriveSongIdentityProfile(nextIntake);
      const compositions = generateCompositions(nextIntake);
      updatedProject = {
        ...current,
        intake: nextIntake,
        identity,
        compositions,
        selectedSpecificationId: compositions[0]?.specificationId ?? null,
        lockedTargets: [],
      };
      return updatedProject;
    });

    setDirty(false);

    if (updatedProject) {
      const nextProj: StudioProject = updatedProject;
      const topSpec = nextProj.compositions[0];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProj));
        setSaved(true);
      } catch {
        setSaved(false);
      }

      if (publication.status === "published" && topSpec) {
        const now = new Date().toISOString();
        const nextSlug = nextProj.intake.slug.trim() || nextProj.projectId;
        const previousSlug = publication.publishedSlug;
        const publishedAt = publication.publishedAt ?? now;
        const record: PublishedRelease = {
          schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
          slug: nextSlug,
          projectId: nextProj.projectId,
          title: nextProj.intake.title,
          creator: nextProj.intake.creator,
          publishedAt,
          updatedAt: now,
          specification: topSpec,
        };
        const serialized = JSON.stringify(record);
        const validated = parseStoredPublishedRelease(serialized);
        if (validated.valid) {
          const nextPublication: PublicationState = {
            status: "published",
            publishedAt,
            updatedAt: now,
            publishedSlug: nextSlug,
          };
          try {
            if (previousSlug && previousSlug !== nextSlug) {
              window.localStorage.removeItem(`${PUBLISHED_PREFIX}${previousSlug}`);
            }
            window.localStorage.setItem(`${PUBLISHED_PREFIX}${nextSlug}`, serialized);
            window.localStorage.setItem(
              `soundflow:publication-state:v1:${nextProj.projectId}`,
              JSON.stringify(nextPublication),
            );
            setPublication(nextPublication);
          } catch {
            setSaved(false);
          }
        }
      }
    }
  }

  async function generate() {
    let workingIntake = project.intake;

    if (
      workingIntake.media.type === "audio" &&
      (!workingIntake.mediaAnalysis || workingIntake.mediaAnalysis.status === "idle")
    ) {
      const source = workingIntake.mediaAnalysis?.source ??
        (workingIntake.media.src.startsWith("idb://") ? "upload" : "demo");
      const pending: MediaAnalysis = {
        source,
        status: "analyzing",
        durationSeconds: null,
        sampleRate: null,
        channels: null,
        rms: null,
        measuredEnergy: null,
        brightness: null,
        rhythmDensity: null,
        dynamicRange: null,
        message: "Decoding audio and extracting energy…",
      };
      setProject((current) => ({
        ...current,
        intake: { ...current.intake, mediaAnalysis: pending },
      }));

      const analysis = await analyzeMediaSource({ src: workingIntake.media.src, source });
      workingIntake = {
        ...workingIntake,
        mediaAnalysis: analysis,
        energy: analysis.measuredEnergy ?? workingIntake.energy,
      };
      setProject((current) => ({
        ...current,
        intake: {
          ...current.intake,
          mediaAnalysis: analysis,
          energy: analysis.measuredEnergy ?? current.intake.energy,
        },
      }));
    }

    const identity = deriveSongIdentityProfile(workingIntake);
    const compositions = generateCompositions(workingIntake);
    setProject((current) => ({
      ...current,
      intake: workingIntake,
      identity,
      compositions,
      selectedSpecificationId: compositions[0]?.specificationId ?? null,
      lockedTargets: [],
    }));
    setDirty(false);
    setStep("identity");
  }

  function selectSpecification(specificationId: string) {
    setProject((current) => ({ ...current, selectedSpecificationId: specificationId }));
  }

  function toggleLock(target: LockKey) {
    setProject((current) => ({
      ...current,
      lockedTargets: current.lockedTargets.includes(target)
        ? current.lockedTargets.filter((item) => item !== target)
        : [...current.lockedTargets, target],
    }));
  }

  function regenerate(target: LockKey) {
    if (!selected) return;
    const updated = regenerateTarget(selected, target, project.lockedTargets);
    setProject((current) => ({
      ...current,
      compositions: current.compositions.map((item) => item.specificationId === selected.specificationId ? updated : item),
    }));
  }

  function publishSelected() {
    if (!selected) return;
    const now = new Date().toISOString();
    const slug = project.intake.slug.trim() || project.projectId;
    const publishedAt = publication.publishedAt ?? now;
    const record: PublishedRelease = {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      slug,
      projectId: project.projectId,
      title: project.intake.title,
      creator: project.intake.creator,
      publishedAt,
      updatedAt: now,
      specification: selected,
    };
    const serialized = JSON.stringify(record);
    const validated = parseStoredPublishedRelease(serialized);
    if (!validated.valid) return;

    const nextPublication: PublicationState = {
      status: "published",
      publishedAt,
      updatedAt: now,
      publishedSlug: slug,
    };

    try {
      window.localStorage.setItem(`${PUBLISHED_PREFIX}${slug}`, serialized);
      window.localStorage.setItem(
        `soundflow:publication-state:v1:${project.projectId}`,
        JSON.stringify(nextPublication),
      );
      setPublication(nextPublication);
    } catch {
      setSaved(false);
    }
  }

  function unpublishSelected() {
    const slug = publication.publishedSlug ?? project.intake.slug;
    try {
      window.localStorage.removeItem(`${PUBLISHED_PREFIX}${slug}`);
      window.localStorage.removeItem(`soundflow:publication-state:v1:${project.projectId}`);
    } finally {
      setPublication(EMPTY_PUBLICATION);
    }
  }

  function openPreview() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setSaved(true);
      window.open("/preview", "_blank", "noopener,noreferrer");
    } catch {
      setSaved(false);
    }
  }

  function resetProject() {
    window.localStorage.removeItem(STORAGE_KEY);
    setProject(createInitialProject());
    setTitleEditedManually(false);
    setStep("input");
    setDirty(false);
  }

  return (
    <div className={styles.studio}>
      <StudioHeader saved={saved} />
      <div className={styles.studioLayout}>
        <StepRail step={step} onStep={setStep} />
        <main className={styles.main}>
          {step === "input" ? (
            <IntakeStep
              intake={project.intake}
              titleEditedManually={titleEditedManually}
              onChange={updateIntake}
              onManualTitleEdit={() => setTitleEditedManually(true)}
              onUseSongTitle={useSongTitle}
              onGenerate={generate}
              onIngest={ingestMedia}
            />
          ) : null}
          {step === "identity" ? <IdentityStep project={project} onContinue={() => setStep("compose")} /> : null}
          {step === "compose" ? (
            <ComposerStep
              project={project}
              device={device}
              onDevice={setDevice}
              onSelect={selectSpecification}
              onToggleLock={toggleLock}
              onRegenerate={regenerate}
              onOpenPreview={openPreview}
              publication={publication}
              onPublish={publishSelected}
              onUnpublish={unpublishSelected}
            />
          ) : null}
        </main>
      </div>
      <footer className={styles.footer}>
        <div><WaveMark /><span><strong>SOUNDFLOW ENGINE</strong><small>Deterministic composition · Schema v{project.schemaVersion}</small></span></div>
        <div>
          {dirty ? <span className={styles.dirtyNotice}>Input changed · regenerate to update directions</span> : null}
          <button type="button" onClick={resetProject}>Reset session</button>
        </div>
      </footer>
    </div>
  );
}
