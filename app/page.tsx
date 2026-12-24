import type { CSSProperties } from "react";
import Image from "next/image";
import { ExperienceShell } from "@/components/experience-shell";
import { MediaPlayer } from "@/components/media-player";
import { release } from "@/data/release";

const releaseTheme = {
  "--release-background": release.theme.palette.background,
  "--release-surface": release.theme.palette.surface,
  "--release-text": release.theme.palette.text,
  "--release-muted": release.theme.palette.mutedText,
  "--release-accent": release.theme.palette.accent,
  "--release-border": release.theme.palette.border,
} as CSSProperties;

const titleWords = release.title.split(" ");
const firstTitleWord = titleWords.shift();
const remainingTitle = titleWords.join(" ");

export default function ReleasePage() {
  return (
    <ExperienceShell
      mood={release.theme.mood}
      style={releaseTheme}
    >
      <a className="skip-link" href="#main-content">
        Skip to release
      </a>

      <header className="site-header">
        <a className="brand" href="#main-content" aria-label="SoundFlow release home">
          <svg className="brand-mark" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="11" />
            <path d="M9 20v-4m4.5 7V13m4.5 13V9m4.5 17V13m4.5 7v-4" />
          </svg>
          <span>SoundFlow</span>
        </a>

        <p className="header-release" aria-hidden="true">
          <span>SF / 001</span>
          {release.title}
        </p>

        <nav className="site-nav" aria-label="Release navigation">
          <a href="#listen">Listen</a>
          <a href="#credits">Credits</a>
          <a href="#platforms">Platforms</a>
        </nav>

        <a className="header-action" href="/studio">
          <span className="live-dot" aria-hidden="true" />
          Creator Studio
        </a>
      </header>

      <main id="main-content">
        <section className="hero" aria-labelledby="release-title">
          <div className="artwork-stage">
            <div className="orbit orbit-outer" aria-hidden="true">
              <span>Dreamy</span>
              <span>Reflective</span>
            </div>
            <div className="orbit orbit-inner" aria-hidden="true" />
            <div className="cover-frame">
              <span className="cover-corner cover-corner-top" aria-hidden="true" />
              <Image
                className="cover-image"
                src={release.cover.src}
                alt={release.cover.alt}
                width={1200}
                height={1200}
                priority
              />
              <span className="cover-corner cover-corner-bottom" aria-hidden="true" />
              <div className="artwork-scan" aria-hidden="true" />
            </div>
            <div className="artwork-meta" aria-hidden="true">
              <span>33.912° N</span>
              <span>THE NIGHT SIGNAL</span>
              <span>118.243° W</span>
            </div>
            <div className="floating-note" aria-hidden="true">
              <span>01</span>
              <p>Best experienced after dark</p>
            </div>
          </div>

          <div className="hero-copy">
            <div className="release-index">
              <span>{release.releaseTypeLabel}</span>
              <span>2026</span>
            </div>
            <h1 id="release-title">
              <span>{firstTitleWord}</span>
              {remainingTitle ? <em>{remainingTitle}</em> : null}
            </h1>
            <p className="artist">
              An audio release by <strong>{release.creator}</strong>
            </p>
            <p className="description">{release.description}</p>

            <ul className="mood-list" aria-label="Release moods">
              {release.moods.map((mood) => (
                <li className="mood-chip" key={mood}>
                  <span aria-hidden="true" />
                  {mood}
                </li>
              ))}
            </ul>

            <div className="hero-actions">
              <a className="button button-primary" href="#listen">
                <span>{release.media.type === "audio" ? "Listen now" : "Watch trailer"}</span>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M7 4.5 14 10l-7 5.5z" />
                </svg>
              </a>
              <a className="button button-secondary" href="#credits">
                Explore the release
                <span aria-hidden="true">↘</span>
              </a>
            </div>

            <div className="scroll-cue" aria-hidden="true">
              <span>Scroll into the world</span>
              <i />
            </div>
          </div>
        </section>

        <div className="signal-ticker" aria-hidden="true">
          <div>
            <span>Sound becomes image</span><i />
            <span>Image becomes memory</span><i />
            <span>Memory becomes motion</span><i />
            <span>Sound becomes image</span><i />
            <span>Image becomes memory</span><i />
            <span>Memory becomes motion</span><i />
          </div>
        </div>

        <section className="listen-section" id="listen" aria-labelledby="listen-title">
          <div className="section-intro" data-reveal>
            <div className="section-number" aria-hidden="true">01</div>
            <div className="section-heading">
              <p className="eyebrow">
                {release.media.type === "audio" ? "The listening room" : "The viewing room"}
              </p>
              <h2 id="listen-title">
                {release.media.type === "audio" ? (
                  <>Press play.<br /><em>Leave the world.</em></>
                ) : (
                  <>Enter the frame.<br /><em>Watch the story.</em></>
                )}
              </h2>
            </div>
            <p className="section-note">
              A private frequency for public feelings. Turn the volume up, slow everything else down.
            </p>
          </div>

          <div className="player-card" data-reveal>
            <div className="player-artwork-wrap" aria-hidden="true">
              <div className="player-vinyl" />
              <Image
                className="player-cover"
                src={release.cover.src}
                alt=""
                width={360}
                height={360}
              />
            </div>
            <div className="player-content">
              <div className="player-heading">
                <div>
                  <p className="player-kicker">
                    {release.media.type === "audio" ? "SoundFlow transmission" : "Official trailer"}
                  </p>
                  <h3>{release.media.title}</h3>
                  <p className="player-artist">{release.creator} · {release.theme.mood}</p>
                </div>
                <span className="player-format" aria-hidden="true">HQ / STEREO</span>
              </div>
              <MediaPlayer media={release.media} />
            </div>
          </div>
        </section>

        <section className="interlude" aria-label="Release statement">
          <div className="interlude-line" aria-hidden="true" />
          <p data-reveal>
            Somewhere between <em>silence</em> and <em>memory</em>,<br />
            a new world begins to resonate.
          </p>
          <div className="interlude-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </section>

        <section className="details-section" aria-label="Release details">
          <div className="details-heading" data-reveal>
            <div className="section-number" aria-hidden="true">02</div>
            <p className="eyebrow">People and places</p>
            <h2>The story<br /><em>behind the signal.</em></h2>
          </div>

          <div className="release-details">
            <section className="detail-panel credits-panel" id="credits" aria-labelledby="credits-title" data-reveal>
              <div className="panel-heading">
                <p className="eyebrow">Release manifest</p>
                <span aria-hidden="true">A—D</span>
              </div>
              <h3 id="credits-title">Credits</h3>
              <dl className="credits-list">
                {release.credits.map((credit, index) => (
                  <div className="credit-row" key={`${credit.role}-${credit.name}`}>
                    <span aria-hidden="true">0{index + 1}</span>
                    <dt>{credit.role}</dt>
                    <dd>{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section
              className="detail-panel platforms-panel"
              id="platforms"
              aria-labelledby="platforms-title"
              data-reveal
            >
              <div className="panel-heading">
                <p className="eyebrow">Choose your frequency</p>
                <span aria-hidden="true">∞</span>
              </div>
              <h3 id="platforms-title">Listen elsewhere</h3>
              <ul className="platform-list">
                {release.links.map((link, index) => (
                  <li key={link.platform}>
                    <a
                      className="platform-link"
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${link.platform} (opens in a new tab)`}
                    >
                      <span className="platform-index" aria-hidden="true">0{index + 1}</span>
                      <strong>{link.platform}</strong>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M6 14 14 6m0 0H7m7 0v7" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <svg className="brand-mark" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="11" />
            <path d="M9 20v-4m4.5 7V13m4.5 13V9m4.5 17V13m4.5 7v-4" />
          </svg>
          <div>
            <strong>SoundFlow</strong>
            <p>A visual experience for every creative release.</p>
          </div>
        </div>
        <p className="footer-coordinate" aria-hidden="true">SF–001 / MIDNIGHT–ECHOES</p>
        <a href="#main-content">Back to the beginning <span aria-hidden="true">↑</span></a>
      </footer>
    </ExperienceShell>
  );
}
