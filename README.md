# SoundFlow — Web Engine Prototype

SoundFlow is a creator-facing platform for publishing music and film releases through adaptive, visually expressive release pages.

This repository currently contains the **first web-only vertical slice** of the SoundFlow Engine: a deterministic composition engine, a Creator Studio, and a full-page renderer that turns a selected composition into a responsive release page.

## Run locally

```bash
npm install
npm run dev
```

- Public showcase release: `http://localhost:3000`
- Creator Studio: `http://localhost:3000/studio`
- Selected composition preview: `http://localhost:3000/preview`

For a production build and checks:

```bash
npm run typecheck
npm run build
npm start
```

## What the prototype does

### Visual system

- Expressive Syne display typography, Space Grotesk UI text, and Instrument Serif editorial accents
- Warm editorial Creator Studio with bento inputs, an interactive signal lab, and a cinematic composition stage
- Adaptive public release pages that preserve each composition's identity
- Responsive motion, scroll-linked scenery, reduced-motion support, and no autoplay

### Public release page — `/`

- Responsive cinematic release page for the fictional **Midnight Echoes** release
- Cover artwork, title, creator, description, and mood tags
- Working audio player with play/pause, seeking, elapsed time, and duration
- Credits and external platform links
- Scenic background, layered motion, keyboard focus states, reduced-motion support, and no autoplay

The same page can render a short-film trailer by changing the `media` object in `data/release.ts`:

```ts
media: {
  type: "video",
  provider: "youtube",
  embedUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID",
  title: "Midnight Echoes — Official Trailer",
}
```

### Creator Studio — `/studio`

- Editable release input, creative direction, mood, genre, visual language, energy, and accent color
- Deterministic Song Identity Profile with controlled vocabulary and confidence/provenance
- Three meaningfully different, ranked template directions
- Desktop, tablet, and mobile composition previews
- Element locking for palette, typography, layout, motion, and imagery
- Targeted regeneration that changes only the selected unlocked element
- Versioned browser persistence through `localStorage`
- Full-page local preview through **Open full preview**

### Composition preview — `/preview`

The selected `DesignSpecification` is resolved through an allowlisted renderer. It supplies:

- Template family and layout variant
- Semantic color tokens
- Typography and image treatment
- Motion preset
- Release content and responsive strategy

The renderer never executes generated HTML, CSS, or JavaScript. This preview is local-only and is not a publicly shareable URL yet.

## Engine architecture

```text
Creator Intake
      ↓
Song Identity Profile
      ↓
Asset / Template Registry
      ↓
Weighted Similarity + Compatibility
      ↓
Three Design Specifications
      ↓
Allowlisted React Renderer
      ↓
Responsive Release Page
```

### Framework-independent engine — `lib/engine`

- `types.ts`: versioned contracts for intake, profile, templates, specifications, projects, and validation
- `registry.ts`: cinematic landscape, editorial performance, and minimal artwork template families
- `engine.ts`: deterministic hashing/seeded choices, profile derivation, scoring, generation, targeted regeneration, and storage validation
- `index.ts`: public exports

The engine has no React, browser, LLM, or external-package dependencies. It is designed to move behind Fastify in a later backend phase.

### Template registry

1. **Cinematic Landscape** — atmospheric, scenery-led release with expressive typography
2. **Editorial Performance** — uppercase poster-like layout with strong portrait treatment
3. **Minimal Artwork** — quiet, artwork-first composition with restrained motion

### Renderer — `components/renderer`

- `spec-release-page.tsx`: full release renderer
- `spec-release-page.module.css`: template-specific visual system
- `local-preview-page.tsx`: validates browser-local project data before rendering

## Project structure

```text
app/
  page.tsx                    Public showcase release
  globals.css                 Public release styles
  studio/page.tsx             Creator Studio route
  preview/page.tsx            Local composition preview route
components/
  audio-player.tsx            Interactive audio controls
  media-player.tsx            Audio/video dispatcher
  experience-shell.tsx        Public release motion/reveals
  studio/                     Creator Studio UI and local state
  renderer/                   Design Specification renderer
lib/
  engine/                     Deterministic composition engine
data/
  release.ts                  Static public release content
public/
  images/                     Demo cover and scenic imagery
  audio/                      Synthetic demo audio
scripts/
  generate-demo-audio.mjs     Original demo audio generator
```

## Generate the demo audio

```bash
node scripts/generate-demo-audio.mjs
```

The included WAV is an original synthetic placeholder, not a mastered recording. Replace it and all platform URLs with creator-owned or properly licensed assets before publishing.

## Prototype boundaries

- Analysis is simulated from structured creator inputs; no model API is required.
- Uploaded binary media is not persisted yet; the prototype uses built-in registry assets.
- Local projects and previews exist only in the current browser.
- Authentication, server persistence, public publishing, audio analysis, and background workers are later phases.
- The engine does not generate arbitrary frontend code.

The platform URLs and media in this demo are placeholders. Replace them with creator-owned or properly licensed destinations and assets before publishing.
