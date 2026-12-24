import type { CSSProperties } from "react";
import { MediaPlayer } from "@/components/media-player";
import { getTemplate } from "@/lib/engine";
import type { DesignSpecification } from "@/lib/engine";
import styles from "./spec-release-page.module.css";

function BrandMark() {
  return (
    <svg className={styles.brandMark} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" />
      <path d="M9 20v-4m4.5 7V13m4.5 13V9m4.5 17V13m4.5 7v-4" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M7 4.5 14 10l-7 5.5z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6 14 14 6m0 0H7m7 0v7" />
    </svg>
  );
}

export function SpecReleasePage({ specification }: { specification: DesignSpecification }) {
  const template = getTemplate(specification.templateId);
  const palette = specification.tokens.palette;
  const scene = specification.templateId === "cinematic-landscape"
    ? "/images/midnight-landscape.svg"
    : specification.content.cover.src;
  const theme = {
    "--spec-background": palette.background,
    "--spec-surface": palette.surface,
    "--spec-text": palette.text,
    "--spec-muted": palette.mutedText,
    "--spec-accent": palette.accent,
    "--spec-border": palette.border,
    "--release-background": palette.background,
    "--release-surface": palette.surface,
    "--release-text": palette.text,
    "--release-muted": palette.mutedText,
    "--release-accent": palette.accent,
    "--release-border": palette.border,
    "--spec-duration": `${specification.motion.durationMs}ms`,
    "--spec-scene": `url("${scene}")`,
  } as CSSProperties;

  return (
    <div
      className={`${styles.release} ${styles[specification.templateId.replaceAll("-", "_")]}`}
      style={theme}
      data-motion={specification.motion.preset}
      data-treatment={specification.imagery.treatment}
    >
      <a className={styles.skipLink} href="#release-main">Skip to release</a>
      <div className={styles.scene} aria-hidden="true" />
      <div className={styles.noise} aria-hidden="true" />

      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="SoundFlow home">
          <BrandMark />
          <span>SoundFlow</span>
        </a>
        <p className={styles.releaseCode} aria-hidden="true">
          <span>SF / {specification.rank.toString().padStart(2, "0")}</span>
          {template.label}
        </p>
        <nav aria-label="Release navigation">
          <a href="#listen">Listen</a>
          <a href="#story">Story</a>
          <a href="#credits">Credits</a>
        </nav>
        <a className={styles.studioLink} href="/studio">Creator Studio <span aria-hidden="true">↗</span></a>
      </header>

      <main id="release-main">
        <section className={styles.hero} aria-labelledby="spec-title">
          <div className={styles.artColumn}>
            <div className={styles.artOrbit} aria-hidden="true"><i /><i /><i /></div>
            <div className={styles.artFrame}>
              <img src={specification.content.cover.src} alt={specification.content.cover.alt} />
              <span aria-hidden="true">{specification.imagery.treatment.replaceAll("-", " ")}</span>
            </div>
            <p className={styles.artCaption} aria-hidden="true">
              <span>{specification.content.genres[0] ?? "release"}</span>
              <span>{specification.generation.deterministicSeed}</span>
            </p>
          </div>

          <div className={styles.heroCopy}>
            <div className={styles.eyebrow}>
              <span>{specification.content.releaseTypeLabel}</span>
              <i />
              <span>{template.label}</span>
            </div>
            <h1 id="spec-title">{specification.content.title}</h1>
            <p className={styles.creator}>A release by <strong>{specification.content.creator}</strong></p>
            <p className={styles.description}>{specification.content.description}</p>
            <div className={styles.moods} aria-label="Release moods">
              {specification.content.moods.map((mood) => <span key={mood}>{mood}</span>)}
            </div>
            <div className={styles.heroActions}>
              <a href="#listen"><PlayIcon /> {specification.content.media.type === "audio" ? "Listen now" : "Watch now"}</a>
              <a href="#story">Explore the story <span aria-hidden="true">↘</span></a>
            </div>
          </div>

          <div className={styles.posterType} aria-hidden="true">
            {specification.content.title.split(" ").map((word) => <span key={word}>{word}</span>)}
          </div>
        </section>

        <div className={styles.marquee} aria-hidden="true">
          <div>
            <span>{specification.content.creator}</span><i />
            <span>{specification.content.title}</span><i />
            <span>{template.label}</span><i />
            <span>{specification.content.creator}</span><i />
            <span>{specification.content.title}</span><i />
            <span>{template.label}</span><i />
          </div>
        </div>

        <section className={styles.listen} id="listen" aria-labelledby="listen-heading">
          <div className={styles.sectionLabel} aria-hidden="true">01 / Experience</div>
          <div className={styles.listenHeading}>
            <p>SoundFlow transmission</p>
            <h2 id="listen-heading">Press play.<br /><em>Enter the release.</em></h2>
          </div>
          <div className={styles.mediaCard}>
            <div className={styles.mediaArt}>
              <img src={specification.content.cover.src} alt="" />
            </div>
            <div className={styles.mediaContent}>
              <div className={styles.mediaMeta}>
                <span>Now playing</span>
                <span>{specification.motion.preset.replaceAll("-", " ")}</span>
              </div>
              <h3>{specification.content.title}</h3>
              <p>{specification.content.creator} · {specification.content.genres.join(" / ")}</p>
              <MediaPlayer media={specification.content.media} />
            </div>
          </div>
        </section>

        <section className={styles.story} id="story" aria-labelledby="story-heading">
          <div className={styles.storyIndex} aria-hidden="true">02</div>
          <p>Release statement</p>
          <h2 id="story-heading">{specification.content.synopsis}</h2>
          <div className={styles.storySignal} aria-hidden="true"><i /><i /><i /><i /><i /></div>
        </section>

        <section className={styles.details} id="credits" aria-labelledby="details-heading">
          <div className={styles.detailsLead}>
            <div className={styles.sectionLabel} aria-hidden="true">03 / Details</div>
            <h2 id="details-heading">People, places<br /><em>and frequencies.</em></h2>
          </div>

          <div className={styles.detailGrid}>
            <section className={styles.creditPanel} aria-labelledby="credit-heading">
              <p>Release manifest</p>
              <h3 id="credit-heading">Credits</h3>
              <dl>
                {specification.content.credits.map((credit, index) => (
                  <div key={`${credit.role}-${credit.name}`}>
                    <span aria-hidden="true">0{index + 1}</span>
                    <dt>{credit.role}</dt>
                    <dd>{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className={styles.linkPanel} aria-labelledby="link-heading">
              <p>Continue listening</p>
              <h3 id="link-heading">Everywhere else</h3>
              <ul>
                {specification.content.links.map((link, index) => (
                  <li key={link.platform}>
                    <a href={link.url} target="_blank" rel="noreferrer" aria-label={`${link.platform} (opens in a new tab)`}>
                      <span aria-hidden="true">0{index + 1}</span>
                      <strong>{link.platform}</strong>
                      <ExternalIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div><BrandMark /><span><strong>SoundFlow</strong><small>A visual world for every release.</small></span></div>
        <p>{specification.specificationId}</p>
        <a href="#release-main">Back to the beginning <span aria-hidden="true">↑</span></a>
      </footer>
    </div>
  );
}
