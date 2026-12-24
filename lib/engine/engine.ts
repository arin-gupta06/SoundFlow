import { TEMPLATE_IDS, getTemplate } from "./registry";
import { SOUNDFLOW_SCHEMA_VERSION } from "./types";
import type {
  CreatorIntake,
  DesignContent,
  DesignSpecification,
  Genre,
  ImageTreatment,
  Imagery,
  Layout,
  LockKey,
  Mood,
  Motion,
  MotionIntensity,
  Palette,
  PaletteTarget,
  PublishedRelease,
  ScoreBreakdown,
  SongIdentityProfile,
  StudioProject,
  StyleTrait,
  TemplateDefinition,
  Typography,
  TypographyPreset,
  ValidationIssue,
  ValidationResult,
} from "./types";

const MOODS: Mood[] = [
  "reflective", "energetic", "intimate", "tense", "hopeful", "playful", "dark", "dreamy", "nostalgic", "minimal",
];
const GENRES: Genre[] = [
  "ambient", "alternative", "cinematic", "electronic", "folk", "hip-hop", "indie", "jazz", "pop", "r-and-b", "rock", "singer-songwriter",
];
const STYLE_TRAITS: StyleTrait[] = [
  "atmospheric", "bold", "cinematic", "editorial", "expressive", "intimate", "minimal", "organic", "polished", "textural",
];
const TYPOGRAPHY_PRESETS: TypographyPreset[] = ["editorial", "modern", "expressive", "minimal"];
const IMAGE_TREATMENTS: ImageTreatment[] = ["soft-cinematic", "natural", "high-contrast", "monochrome"];
const MOTION_INTENSITIES: MotionIntensity[] = ["none", "subtle", "moderate"];
const LOCK_KEYS: LockKey[] = ["palette", "typography", "layout", "motion", "imagery"];

const PALETTE_ALTERNATIVES: Record<TemplateDefinition["id"], Palette[]> = {
  "cinematic-landscape": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#101018", surface: "#1B1B28", text: "#F6F3FA", mutedText: "#B7B1C2", accent: "#A78BFA", border: "#383447" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#0C1620", surface: "#152635", text: "#F1F7FA", mutedText: "#A7BBC5", accent: "#6DD3CE", border: "#2C4657" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#1B1117", surface: "#2B1B25", text: "#FFF3F7", mutedText: "#CEADB9", accent: "#F08BA8", border: "#513342" },
  ],
  "editorial-performance": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#181411", surface: "#27211C", text: "#FFF8EE", mutedText: "#C9BBAA", accent: "#F59E72", border: "#493C31" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#17120F", surface: "#2A1C17", text: "#FFF6EC", mutedText: "#CDB6A8", accent: "#F3B44C", border: "#50372C" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#14171A", surface: "#22272B", text: "#F7F8F5", mutedText: "#B5BCB8", accent: "#7FD1AE", border: "#3C4645" },
  ],
  "minimal-artwork": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#121212", surface: "#1D1D1D", text: "#F5F5F2", mutedText: "#ACACA5", accent: "#D4D4C7", border: "#363633" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#F1EFEA", surface: "#FAF9F6", text: "#1D1D1B", mutedText: "#64645E", accent: "#635B4E", border: "#D2CFC7" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#111718", surface: "#1B2324", text: "#F0F5F4", mutedText: "#A5B0AE", accent: "#9CB8B2", border: "#34403F" },
  ],
  "neon-pulse": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#07070B", surface: "#11111B", text: "#F4F7FF", mutedText: "#979BB4", accent: "#B6FF38", border: "#292A40" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#0D0714", surface: "#181023", text: "#FAF4FF", mutedText: "#B2A3C7", accent: "#F72585", border: "#382346" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#061214", surface: "#0C2024", text: "#EFFEFF", mutedText: "#96B8BE", accent: "#00E5FF", border: "#1C4148" },
  ],
  "analog-collage": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#E7DCC8", surface: "#F5EDDE", text: "#24211D", mutedText: "#6E6559", accent: "#D9482B", border: "#B8A98F" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#DED8CA", surface: "#EEE8DB", text: "#1F211D", mutedText: "#5D6258", accent: "#4A6B4F", border: "#A9A394" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#E8D5CF", surface: "#F5E7E1", text: "#2C1D1B", mutedText: "#745D58", accent: "#A83B58", border: "#BEA29B" },
  ],
  "brutalist-poster": [
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#F2F0E9", surface: "#FFFFFF", text: "#0A0A0A", mutedText: "#55524C", accent: "#FF3D00", border: "#0A0A0A" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#F4E800", surface: "#FFF79A", text: "#0A0A0A", mutedText: "#454300", accent: "#153CFF", border: "#0A0A0A" },
    { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, background: "#0A0A0A", surface: "#171717", text: "#F4F1E8", mutedText: "#B0ACA2", accent: "#FF4D00", border: "#F4F1E8" },
  ],
};

function clamp(value: number, minimum: number, maximum: number): number {
  if (!Number.isFinite(value)) return minimum;
  return Math.min(maximum, Math.max(minimum, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function unique<T>(values: T[]): T[] {
  return values.filter((value, index) => values.indexOf(value) === index);
}

function overlapCount<T>(left: T[], right: T[]): number {
  return unique(left).filter((value) => right.includes(value)).length;
}

function stableSerialize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableSerialize(record[key])}`).join(",")}}`;
}

function stableHash(value: unknown): number {
  const input = typeof value === "string" ? value : stableSerialize(value);
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seedText(value: unknown): string {
  return stableHash(value).toString(16).padStart(8, "0");
}

function choose<T>(values: readonly T[], seed: string): T {
  if (values.length === 0) throw new Error("Cannot choose from an empty collection.");
  return values[stableHash(seed) % values.length] as T;
}

function inferredMood(intake: CreatorIntake): Mood {
  const text = `${intake.title} ${intake.description} ${intake.synopsis}`.toLowerCase();
  const cues: Array<[Mood, string[]]> = [
    ["dreamy", ["dream", "imagination", "moon", "float"]],
    ["reflective", ["thought", "memory", "silence", "reflect"]],
    ["dark", ["dark", "night", "shadow"]],
    ["hopeful", ["hope", "light", "rise"]],
    ["energetic", ["energy", "dance", "rush"]],
    ["intimate", ["close", "private", "whisper"]],
  ];
  let best: { mood: Mood; matches: number } = { mood: "reflective", matches: 0 };
  cues.forEach(([mood, words]) => {
    const matches = words.filter((word) => text.includes(word)).length;
    if (matches > best.matches) best = { mood, matches };
  });
  return best.mood;
}

function deriveKeywords(intake: CreatorIntake, mood: Mood, genre: Genre): string[] {
  const text = `${intake.title} ${intake.description} ${intake.synopsis}`.toLowerCase();
  const vocabulary = [
    "silence", "thoughts", "imagination", "night", "moon", "memory", "journey", "dream", "light", "shadow", "rhythm", "motion",
  ];
  return unique([mood, genre, ...intake.styleTraits, ...vocabulary.filter((word) => text.includes(word))]).slice(0, 8);
}

type ExtractedAudioFeatures = {
  hasAudio: boolean;
  energy: number;
  brightness: number;
  rhythmDensity: number;
  dynamicRange: number;
};

function extractAudioFeatures(intake: CreatorIntake): ExtractedAudioFeatures {
  const analysis = intake.mediaAnalysis;
  if (analysis?.status === "ready" && analysis.measuredEnergy !== null) {
    return {
      hasAudio: true,
      energy: round(clamp(analysis.measuredEnergy, 0, 1)),
      brightness: round(clamp(analysis.brightness ?? 0.45, 0, 1)),
      rhythmDensity: round(clamp(analysis.rhythmDensity ?? 0.45, 0, 1)),
      dynamicRange: round(clamp(analysis.dynamicRange ?? 0.45, 0, 1)),
    };
  }
  return {
    hasAudio: false,
    energy: round(clamp(intake.energy, 0, 1)),
    brightness: 0.45,
    rhythmDensity: 0.45,
    dynamicRange: 0.45,
  };
}

function inferAudioMoods(features: ExtractedAudioFeatures): Mood[] {
  const { energy, brightness, rhythmDensity, dynamicRange } = features;
  if (energy < 0.28) {
    if (brightness < 0.3 && rhythmDensity < 0.25) {
      return dynamicRange < 0.2 ? ["minimal", "reflective", "intimate"] : ["reflective", "intimate", "minimal"];
    }
    if (brightness >= 0.45) {
      return ["dreamy", "hopeful", "intimate"];
    }
    return ["reflective", "intimate", "minimal"];
  }
  if (energy < 0.5) {
    if (rhythmDensity >= 0.55 && brightness >= 0.5) {
      return ["energetic", "playful", "hopeful"];
    }
    if (brightness < 0.35) {
      return ["dark", "nostalgic", "reflective"];
    }
    return ["hopeful", "nostalgic", "dreamy"];
  }
  if (brightness >= 0.52 && rhythmDensity >= 0.55) {
    return ["energetic", "playful", "tense"];
  }
  if (brightness < 0.4 && dynamicRange >= 0.45) {
    return ["tense", "dark", "energetic"];
  }
  return ["energetic", "hopeful", "tense"];
}

function inferAudioGenres(features: ExtractedAudioFeatures): Genre[] {
  const { energy, brightness, rhythmDensity, dynamicRange } = features;
  if (energy < 0.28 && rhythmDensity < 0.3) {
    return brightness < 0.3 ? ["ambient", "singer-songwriter"] : ["ambient", "folk"];
  }
  if (rhythmDensity >= 0.55 && brightness >= 0.5) {
    return dynamicRange >= 0.48 ? ["electronic", "hip-hop"] : ["electronic", "pop"];
  }
  if (energy >= 0.55 && dynamicRange >= 0.45 && brightness < 0.45) {
    return ["rock", "alternative"];
  }
  if (energy < 0.48 && dynamicRange >= 0.35) {
    return ["indie", "alternative"];
  }
  return ["r-and-b", "indie"];
}

function inferAudioTraits(features: ExtractedAudioFeatures): StyleTrait[] {
  const { energy, brightness, rhythmDensity, dynamicRange } = features;
  const traits: StyleTrait[] = [];
  if (energy < 0.28 && rhythmDensity < 0.3) {
    traits.push("minimal", "intimate", "atmospheric");
  } else if (energy >= 0.5 || rhythmDensity >= 0.55) {
    traits.push("bold", "expressive");
    traits.push(brightness >= 0.55 ? "polished" : "cinematic");
  } else {
    traits.push("organic", "editorial", "textural");
  }
  if (dynamicRange >= 0.45 && !traits.includes("cinematic")) {
    traits.push("cinematic");
  }
  return unique(traits).slice(0, 4);
}

export function deriveSongIdentityProfile(intake: CreatorIntake): SongIdentityProfile {
  const features = extractAudioFeatures(intake);
  const creatorMoods = unique(intake.moods.filter((mood) => MOODS.includes(mood)));
  const creatorGenres = unique(intake.genres.filter((genre) => GENRES.includes(genre)));
  const creatorTraits = unique(intake.styleTraits.filter((trait) => STYLE_TRAITS.includes(trait)));

  if (features.hasAudio) {
    const audioMoods = inferAudioMoods(features);
    const audioGenres = inferAudioGenres(features);
    const audioTraits = inferAudioTraits(features);
    const primaryMood = audioMoods[0] ?? "reflective";
    const secondaryMoods = unique([...audioMoods.slice(1), ...creatorMoods]).filter((mood) => mood !== primaryMood).slice(0, 4);
    const primaryGenre = audioGenres[0] ?? "ambient";
    const genres = unique([...audioGenres, ...creatorGenres]).slice(0, 4);
    const styleTraits = unique([...audioTraits, ...creatorTraits]).slice(0, 5);
    const creatorSignals = Number(creatorMoods.length > 0) + Number(creatorGenres.length > 0) + Number(creatorTraits.length > 0);
    const signals = 4 + creatorSignals;
    const score = round(clamp(0.68 + creatorSignals * 0.06, 0, 0.95));
    const level = score >= 0.78 ? "high" : score >= 0.6 ? "medium" : "low";

    return {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      primaryMood,
      secondaryMoods,
      primaryGenre,
      genres,
      styleTraits,
      energy: features.energy,
      keywords: deriveKeywords(intake, primaryMood, primaryGenre),
      provenance: {
        source: "audio-features",
        fields: ["measuredEnergy", "brightness", "rhythmDensity", "dynamicRange", "moods", "genres", "styleTraits"],
        method: "audio-feature-inference-v1",
      },
      confidence: {
        level,
        score,
        signals,
        explanation: `Derived from decoded waveform features (energy ${Math.round(features.energy * 100)}%, brightness ${Math.round(features.brightness * 100)}%, rhythm ${Math.round(features.rhythmDensity * 100)}%, dynamics ${Math.round(features.dynamicRange * 100)}%) with creator tags as secondary direction.`,
      },
    };
  }

  const primaryMood = creatorMoods[0] ?? inferredMood(intake);
  const primaryGenre = creatorGenres[0] ?? "ambient";
  const energy = features.energy;
  const signals = Number(creatorMoods.length > 0) + Number(creatorGenres.length > 0) + Number(creatorTraits.length > 0) + Number(intake.description.trim().length > 0) + Number(intake.preferences.preferredTemplates.length > 0);
  const score = round(clamp(0.46 + signals * 0.09, 0, 0.91));
  const level = score >= 0.78 ? "high" : score >= 0.6 ? "medium" : "low";

  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    primaryMood,
    secondaryMoods: creatorMoods.filter((mood) => mood !== primaryMood),
    primaryGenre,
    genres: creatorGenres.length > 0 ? creatorGenres : [primaryGenre],
    styleTraits: creatorTraits.length > 0 ? creatorTraits : ["atmospheric"],
    energy,
    keywords: deriveKeywords(intake, primaryMood, primaryGenre),
    provenance: {
      source: "creator-intake",
      fields: ["moods", "genres", "styleTraits", "energy", "description", "preferences"],
      method: "controlled-vocabulary-v1",
    },
    confidence: {
      level,
      score,
      signals,
      explanation: `${signals} creator-provided signal groups informed this controlled-vocabulary profile.`,
    },
  };
}

const TEMPLATE_FEATURE_TARGETS: Record<TemplateDefinition["id"], {
  energy: number;
  brightness: number;
  rhythmDensity: number;
  dynamicRange: number;
}> = {
  "minimal-artwork": { energy: 0.14, brightness: 0.20, rhythmDensity: 0.12, dynamicRange: 0.20 },
  "cinematic-landscape": { energy: 0.28, brightness: 0.28, rhythmDensity: 0.22, dynamicRange: 0.72 },
  "analog-collage": { energy: 0.36, brightness: 0.44, rhythmDensity: 0.36, dynamicRange: 0.36 },
  "editorial-performance": { energy: 0.48, brightness: 0.48, rhythmDensity: 0.48, dynamicRange: 0.50 },
  "brutalist-poster": { energy: 0.68, brightness: 0.55, rhythmDensity: 0.65, dynamicRange: 0.72 },
  "neon-pulse": { energy: 0.72, brightness: 0.72, rhythmDensity: 0.76, dynamicRange: 0.45 },
};

function scoreTemplate(intake: CreatorIntake, profile: SongIdentityProfile, template: TemplateDefinition): ScoreBreakdown {
  const features = extractAudioFeatures(intake);
  const target = TEMPLATE_FEATURE_TARGETS[template.id];
  const featureDistance = (
    Math.abs(features.energy - target.energy) * 1.25 +
    Math.abs(features.brightness - target.brightness) * 1.05 +
    Math.abs(features.rhythmDensity - target.rhythmDensity) * 1.15 +
    Math.abs(features.dynamicRange - target.dynamicRange) * 0.75
  ) / 4.0;
  const featureAlignment = Math.max(0, 44 * (1 - featureDistance * 1.55));

  const moodMatches = overlapCount([profile.primaryMood, ...profile.secondaryMoods], template.compatibleMoods);
  const genreMatches = overlapCount(profile.genres, template.compatibleGenres);
  const traitMatches = overlapCount(profile.styleTraits, template.styleTraits);
  const identityAlignment = Math.min(20, Math.min(8, moodMatches * 4) + Math.min(6, genreMatches * 3) + Math.min(6, traitMatches * 2));
  const songAlignment = round(Math.min(64, featureAlignment + identityAlignment));

  const preferredTemplate = intake.preferences.preferredTemplates.includes(template.id) ? 6 : 0;
  const typographyPreference = overlapCount(intake.preferences.typography, template.capabilities.typographyPresets) > 0 ? 3 : 0;
  const imageryPreference = overlapCount(intake.preferences.imageTreatment, template.capabilities.imageTreatments) > 0 ? 2 : 0;
  const motionPreference = intake.preferences.motionIntensity === "none"
    ? Number(template.capabilities.motionPresets.includes("still")) * 2
    : Number(template.capabilities.motionPresets.some((preset) => preset !== "still")) * 2;
  const artistPreference = preferredTemplate + typographyPreference + imageryPreference + motionPreference;

  const moodCompatibility = template.compatibleMoods.includes(profile.primaryMood) ? 10 : 3;
  const genreCompatibility = template.compatibleGenres.includes(profile.primaryGenre) ? 8 : 2;
  const styleCompatibility = Math.min(5, traitMatches * 2.5);
  const energyCompatibility = Math.abs(profile.energy - target.energy) <= 0.3 ? 4 : 0;
  const compatibility = round(moodCompatibility + genreCompatibility + styleCompatibility + energyCompatibility);

  return { songAlignment, artistPreference, compatibility, total: round(songAlignment + artistPreference + compatibility) };
}

function withAccent(palette: Palette, accentColor: string | null): Palette {
  if (accentColor === null || !/^#[0-9a-f]{6}$/i.test(accentColor)) return { ...palette };
  return { ...palette, accent: accentColor.toUpperCase() };
}

function createPalette(intake: CreatorIntake, template: TemplateDefinition, seed: string, revision = 1): PaletteTarget {
  const alternatives = PALETTE_ALTERNATIVES[template.id];
  const features = extractAudioFeatures(intake);
  let index = 0;
  if (features.hasAudio) {
    if (features.brightness >= 0.58 && features.energy >= 0.45) {
      index = alternatives.length > 1 ? 1 : 0;
    } else if (features.brightness < 0.3 || features.dynamicRange >= 0.6) {
      index = alternatives.length > 2 ? 2 : 0;
    }
    index = (index + (revision - 1)) % alternatives.length;
  } else {
    index = (stableHash(`${seed}:palette:${revision}`) % alternatives.length);
  }
  const palette = withAccent(alternatives[index] as Palette, intake.preferences.accentColor);
  return { ...palette, revision };
}

function createTypography(intake: CreatorIntake, template: TemplateDefinition, _seed: string, revision = 1, previous?: Typography): Typography {
  const features = extractAudioFeatures(intake);
  const options = template.capabilities.typographyPresets;
  let desired: TypographyPreset = options[0] as TypographyPreset;
  if (features.energy >= 0.55 || features.rhythmDensity >= 0.6) {
    desired = options.includes("expressive")
      ? "expressive"
      : options.includes("modern")
        ? "modern"
        : options[0] as TypographyPreset;
  } else if (features.energy < 0.28) {
    desired = options.includes("minimal")
      ? "minimal"
      : options.includes("editorial")
        ? "editorial"
        : options[0] as TypographyPreset;
  } else {
    desired = options.includes("editorial")
      ? "editorial"
      : options.includes("modern")
        ? "modern"
        : options[0] as TypographyPreset;
  }

  let preset = desired;
  if (previous && options.length > 1) {
    preset = options[(options.indexOf(previous.preset) + 1) % options.length] as TypographyPreset;
  } else if (!previous && intake.preferences.typography.length > 0) {
    const preferred = intake.preferences.typography.find((item) => options.includes(item));
    if (preferred && !features.hasAudio) preset = preferred;
  }

  const displayScale: Typography["displayScale"] = features.energy >= 0.55 || features.dynamicRange >= 0.55
    ? "dramatic"
    : features.energy < 0.25
      ? "compact"
      : "balanced";
  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    revision,
    preset,
    displayScale,
    bodyMeasure: features.energy < 0.3 ? "narrow" : features.rhythmDensity >= 0.6 ? "wide" : "balanced",
    headingWeight: features.energy >= 0.5 || preset === "expressive" ? 700 : features.energy < 0.25 || preset === "minimal" ? 500 : 600,
    bodyWeight: features.energy >= 0.55 || preset === "expressive" ? 500 : 400,
  };
}

function createLayout(intake: CreatorIntake, template: TemplateDefinition, _seed: string, revision = 1, previous?: Layout): Layout {
  const features = extractAudioFeatures(intake);
  const options = template.capabilities.layouts;
  let variant = options[0] as Layout["variant"];
  if (previous && options.length > 1) {
    variant = options[(options.indexOf(previous.variant) + 1) % options.length] as Layout["variant"];
  } else if (features.energy < 0.25 && options.includes("artwork-led")) {
    variant = "artwork-led";
  }

  const contentDensity: Layout["contentDensity"] = features.energy < 0.28 && features.rhythmDensity < 0.3
    ? "airy"
    : features.rhythmDensity >= 0.55 || features.energy >= 0.6
      ? "compact"
      : "balanced";

  if (variant === "landscape-led") {
    return { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, revision, variant, heroAlignment: "left", artworkPosition: "background", contentDensity, sectionOrder: ["hero", "media", "story", "credits", "links"] };
  }
  if (variant === "performance-led") {
    return { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, revision, variant, heroAlignment: "left", artworkPosition: "leading", contentDensity, sectionOrder: ["hero", "story", "media", "credits", "links"] };
  }
  if (variant === "grid-led") {
    return { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, revision, variant, heroAlignment: "center", artworkPosition: "center", contentDensity, sectionOrder: ["hero", "media", "story", "links", "credits"] };
  }
  if (variant === "collage-led") {
    return { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, revision, variant, heroAlignment: "left", artworkPosition: "leading", contentDensity, sectionOrder: ["hero", "story", "media", "links", "credits"] };
  }
  if (variant === "poster-led") {
    return { schemaVersion: SOUNDFLOW_SCHEMA_VERSION, revision, variant, heroAlignment: "left", artworkPosition: "leading", contentDensity, sectionOrder: ["hero", "media", "links", "story", "credits"] };
  }
  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    revision,
    variant,
    heroAlignment: features.energy >= 0.5 ? "left" : "center",
    artworkPosition: "center",
    contentDensity,
    sectionOrder: ["hero", "media", "credits", "story", "links"],
  };
}

function createMotion(intake: CreatorIntake, template: TemplateDefinition, _seed: string, revision = 1, previous?: Motion): Motion {
  const features = extractAudioFeatures(intake);
  const options = template.capabilities.motionPresets;
  const requested = intake.preferences.motionIntensity;

  let preset: Motion["preset"];
  if (requested === "none" && options.includes("still")) {
    preset = "still";
  } else if (features.rhythmDensity >= 0.5 || features.energy >= 0.55) {
    preset = options.includes("rhythmic-rise")
      ? "rhythmic-rise"
      : options.includes("gentle-reveal")
        ? "gentle-reveal"
        : options[0] as Motion["preset"];
  } else if (features.energy < 0.25 && features.rhythmDensity < 0.25) {
    preset = options.includes("slow-drift")
      ? "slow-drift"
      : options.includes("still")
        ? "still"
        : options[0] as Motion["preset"];
  } else {
    preset = options.includes("gentle-reveal")
      ? "gentle-reveal"
      : options[0] as Motion["preset"];
  }

  if (previous && options.length > 1) {
    preset = options[(options.indexOf(previous.preset) + 1) % options.length] as Motion["preset"];
  }

  const intensity: MotionIntensity = preset === "still"
    ? "none"
    : features.rhythmDensity >= 0.5 || features.energy >= 0.55
      ? "moderate"
      : "subtle";
  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    revision,
    preset,
    intensity,
    durationMs: preset === "still" ? 0 : preset === "slow-drift" ? 1400 : preset === "rhythmic-rise" ? 440 : 720,
    staggerMs: preset === "still" ? 0 : preset === "rhythmic-rise" ? 65 : 110,
    reducedMotionPreset: "still",
  };
}

function createImagery(intake: CreatorIntake, template: TemplateDefinition, _seed: string, revision = 1, previous?: Imagery): Imagery {
  const features = extractAudioFeatures(intake);
  const options = template.capabilities.imageTreatments;
  let treatment: ImageTreatment;

  if (features.energy >= 0.5 || features.dynamicRange >= 0.5) {
    treatment = options.includes("high-contrast")
      ? "high-contrast"
      : options.includes("natural")
        ? "natural"
        : options[0] as ImageTreatment;
  } else if (features.brightness < 0.3 && features.energy < 0.3) {
    treatment = options.includes("soft-cinematic")
      ? "soft-cinematic"
      : options.includes("monochrome")
        ? "monochrome"
        : options[0] as ImageTreatment;
  } else {
    treatment = options.includes("natural")
      ? "natural"
      : options[0] as ImageTreatment;
  }

  if (previous && options.length > 1) {
    treatment = options[(options.indexOf(previous.treatment) + 1) % options.length] as ImageTreatment;
  }

  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    revision,
    treatment,
    crop: template.id === "cinematic-landscape"
      ? "landscape"
      : template.id === "editorial-performance" || template.id === "analog-collage" || template.id === "brutalist-poster"
        ? "portrait"
        : "square",
    overlay: treatment === "high-contrast" ? "strong" : treatment === "soft-cinematic" ? "soft" : "none",
    focalPoint: template.id === "editorial-performance" || template.id === "brutalist-poster"
      ? "artist"
      : template.id === "cinematic-landscape"
        ? "upper-center"
        : "center",
  };
}

function copyContent(intake: CreatorIntake): DesignContent {
  const media = intake.media.type === "audio"
    ? { ...intake.media, title: intake.title || intake.media.title }
    : { ...intake.media };
  return {
    slug: intake.slug,
    title: intake.title,
    creator: intake.creator,
    releaseType: intake.releaseType,
    releaseTypeLabel: intake.releaseTypeLabel,
    description: intake.description,
    synopsis: intake.synopsis,
    cover: { ...intake.cover },
    media,
    moods: [...intake.moods],
    genres: [...intake.genres],
    credits: intake.credits.map((credit) => ({ ...credit })),
    links: intake.links.map((link) => ({ ...link })),
  };
}

function explainScore(template: TemplateDefinition, profile: SongIdentityProfile, score: ScoreBreakdown): string[] {
  const moodFit = template.compatibleMoods.includes(profile.primaryMood)
    ? `${template.label} directly supports the ${profile.primaryMood} mood.`
    : `${template.label} provides a deliberate contrast to the ${profile.primaryMood} mood.`;
  const genreFit = template.compatibleGenres.includes(profile.primaryGenre)
    ? `${profile.primaryGenre} is in this template's compatible genre set.`
    : `${profile.primaryGenre} uses this template as a cross-genre treatment.`;
  return [
    moodFit,
    genreFit,
    `Score ${score.total}: song alignment ${score.songAlignment}, artist preference ${score.artistPreference}, compatibility ${score.compatibility}.`,
  ];
}

export function generateCompositions(intake: CreatorIntake): DesignSpecification[] {
  const profile = deriveSongIdentityProfile(intake);
  const rootSeed = seedText(intake);
  const drafts = TEMPLATE_IDS.map((templateId) => {
    const template = getTemplate(templateId);
    const score = scoreTemplate(intake, profile, template);
    const seed = `${rootSeed}:${templateId}`;
    const palette = createPalette(intake, template, seed);
    return {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      specificationId: `spec-${templateId}-${seedText(seed)}`,
      templateId,
      rank: 1,
      score,
      explanation: explainScore(template, profile, score),
      content: copyContent(intake),
      tokens: {
        spacingScale: templateId === "cinematic-landscape" ? "expansive" as const : templateId === "minimal-artwork" ? "balanced" as const : "compact" as const,
        cornerRadius: templateId === "editorial-performance" ? "none" as const : templateId === "minimal-artwork" ? "subtle" as const : "rounded" as const,
        borderStyle: templateId === "cinematic-landscape" ? "none" as const : "hairline" as const,
        palette,
      },
      typography: createTypography(intake, template, seed),
      layout: createLayout(intake, template, seed),
      motion: createMotion(intake, template, seed),
      imagery: createImagery(intake, template, seed),
      responsive: {
        mobileStrategy: template.mobileStrategy,
        breakpointPx: 768 as const,
        navigation: "condensed" as const,
        mediaWidth: templateId === "editorial-performance" ? "contained" as const : "full" as const,
        titleScale: "fluid" as const,
      },
      generation: {
        schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
        engineVersion: "1.0.0" as const,
        kind: "initial" as const,
        deterministicSeed: seedText(seed),
        profileConfidence: profile.confidence.score,
        sourceProjectId: intake.projectId,
      },
    };
  });

  return drafts
    .sort((left, right) => right.score.total - left.score.total || left.templateId.localeCompare(right.templateId))
    .map((draft, index) => ({ ...draft, rank: index + 1 }));
}

function intakeFromSpecification(specification: DesignSpecification): CreatorIntake {
  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    projectId: specification.generation.sourceProjectId,
    slug: specification.content.slug,
    title: specification.content.title,
    creator: specification.content.creator,
    releaseType: specification.content.releaseType,
    releaseTypeLabel: specification.content.releaseTypeLabel,
    description: specification.content.description,
    synopsis: specification.content.synopsis,
    cover: { ...specification.content.cover },
    media: { ...specification.content.media },
    moods: [...specification.content.moods],
    genres: [...specification.content.genres],
    styleTraits: [],
    energy: 0.5,
    credits: specification.content.credits.map((credit) => ({ ...credit })),
    links: specification.content.links.map((link) => ({ ...link })),
    preferences: {
      preferredTemplates: [specification.templateId],
      typography: [specification.typography.preset],
      imageTreatment: [specification.imagery.treatment],
      motionIntensity: specification.motion.intensity,
      accentColor: null,
    },
  };
}

export function regenerateTarget(
  specification: DesignSpecification,
  target: LockKey,
  lockedTargets: readonly LockKey[],
): DesignSpecification {
  if (lockedTargets.includes(target)) return specification;
  const template = getTemplate(specification.templateId);
  const intake = intakeFromSpecification(specification);
  const seed = `${specification.generation.deterministicSeed}:regenerate`;

  if (target === "palette") {
    const revision = specification.tokens.palette.revision + 1;
    const alternatives = PALETTE_ALTERNATIVES[template.id];
    let palette = createPalette(intake, template, seed, revision);
    if (alternatives.length > 1 && stableSerialize(palette) === stableSerialize({ ...specification.tokens.palette, revision })) {
      const currentIndex = alternatives.findIndex((candidate) => candidate.background === specification.tokens.palette.background);
      palette = { ...alternatives[(currentIndex + 1 + alternatives.length) % alternatives.length] as Palette, revision };
    }
    return { ...specification, tokens: { ...specification.tokens, palette } };
  }
  if (target === "typography") {
    return { ...specification, typography: createTypography(intake, template, seed, specification.typography.revision + 1, specification.typography) };
  }
  if (target === "layout") {
    return { ...specification, layout: createLayout(intake, template, seed, specification.layout.revision + 1, specification.layout) };
  }
  if (target === "motion") {
    return { ...specification, motion: createMotion(intake, template, seed, specification.motion.revision + 1, specification.motion) };
  }
  return { ...specification, imagery: createImagery(intake, template, seed, specification.imagery.revision + 1, specification.imagery) };
}

export function createDefaultIntake(): CreatorIntake {
  return {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    projectId: "midnight-echoes",
    slug: "midnight-echoes",
    title: "Midnight Echoes",
    creator: "ArinVerse",
    releaseType: "music",
    releaseTypeLabel: "New single",
    description: "A journey through silence and thoughts, where music meets imagination. Headphones recommended.",
    synopsis: "A nocturnal, reflective single shaped by silence, imagination, and flowing violet sound waves.",
    cover: {
      src: "/images/midnight-echoes-cover.svg",
      alt: "Midnight Echoes cover artwork: a luminous moon above flowing violet sound waves",
    },
    media: { type: "audio", src: "/audio/midnight-echoes-demo.wav", title: "Midnight Echoes" },
    mediaAnalysis: {
      source: "demo",
      status: "idle",
      durationSeconds: 32,
      sampleRate: 44100,
      channels: 2,
      rms: null,
      measuredEnergy: null,
      brightness: null,
      rhythmDensity: null,
      dynamicRange: null,
      message: "Built-in demo audio is ready. Run analysis to measure it.",
    },
    moods: ["dreamy", "reflective"],
    genres: ["ambient", "electronic"],
    styleTraits: ["atmospheric", "cinematic", "textural"],
    energy: 0.38,
    credits: [
      { role: "Performed by", name: "ArinVerse" },
      { role: "Written by", name: "ArinVerse" },
      { role: "Produced by", name: "ArinVerse" },
      { role: "Artwork", name: "SoundFlow Studio" },
    ],
    links: [
      { platform: "Spotify", url: "https://open.spotify.com/" },
      { platform: "Apple Music", url: "https://music.apple.com/" },
      { platform: "YouTube", url: "https://www.youtube.com/" },
      { platform: "Bandcamp", url: "https://bandcamp.com/" },
    ],
    preferences: {
      preferredTemplates: [],
      typography: [],
      imageTreatment: [],
      motionIntensity: "subtle",
      accentColor: null,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function hasVersion(value: Record<string, unknown>): boolean {
  return value.schemaVersion === SOUNDFLOW_SCHEMA_VERSION;
}

function isMember<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === "string" && values.includes(value as T);
}

function isCreatorMedia(value: unknown): boolean {
  if (!isRecord(value) || !isString(value.title)) return false;
  if (value.type === "audio") {
    return isString(value.src)
      && (value.fileName === undefined || isString(value.fileName))
      && (value.mimeType === undefined || isString(value.mimeType))
      && (value.sizeBytes === undefined || isFiniteNumber(value.sizeBytes))
      && (value.durationSeconds === undefined || isFiniteNumber(value.durationSeconds))
      && (value.sampleRate === undefined || isFiniteNumber(value.sampleRate))
      && (value.channels === undefined || isFiniteNumber(value.channels));
  }
  return value.type === "video" && (value.provider === "youtube" || value.provider === "vimeo") && isString(value.embedUrl);
}

function isPalette(value: unknown): boolean {
  return isRecord(value) && hasVersion(value)
    && ["background", "surface", "text", "mutedText", "accent", "border"].every((key) => isString(value[key]));
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCredits(value: unknown): boolean {
  return Array.isArray(value) && value.every((item) => isRecord(item) && isString(item.role) && isString(item.name));
}

function isLinks(value: unknown): boolean {
  return Array.isArray(value) && value.every((item) => isRecord(item) && isString(item.platform) && isString(item.url));
}

function isMediaAnalysis(value: unknown): boolean {
  return isRecord(value)
    && isMember(value.source, ["demo", "upload", "url"])
    && isMember(value.status, ["idle", "analyzing", "ready", "metadata-only", "error"])
    && (value.durationSeconds === null || isFiniteNumber(value.durationSeconds))
    && (value.sampleRate === null || isFiniteNumber(value.sampleRate))
    && (value.channels === null || isFiniteNumber(value.channels))
    && (value.rms === null || isFiniteNumber(value.rms))
    && (value.measuredEnergy === null || isFiniteNumber(value.measuredEnergy))
    && (value.brightness === undefined || value.brightness === null || isFiniteNumber(value.brightness))
    && (value.rhythmDensity === undefined || value.rhythmDensity === null || isFiniteNumber(value.rhythmDensity))
    && (value.dynamicRange === undefined || value.dynamicRange === null || isFiniteNumber(value.dynamicRange))
    && isString(value.message);
}

export function isCreatorIntake(value: unknown): value is CreatorIntake {
  if (!isRecord(value) || !hasVersion(value) || !isRecord(value.cover) || !isRecord(value.preferences)) return false;
  const requiredStrings = ["projectId", "slug", "title", "creator", "releaseTypeLabel", "description", "synopsis"];
  return requiredStrings.every((key) => isString(value[key]))
    && isMember(value.releaseType, ["music", "short-film", "music-video", "trailer", "other"])
    && isString(value.cover.src) && isString(value.cover.alt)
    && isCreatorMedia(value.media)
    && (value.mediaAnalysis === undefined || isMediaAnalysis(value.mediaAnalysis))
    && Array.isArray(value.moods) && value.moods.every((item) => isMember(item, MOODS))
    && Array.isArray(value.genres) && value.genres.every((item) => isMember(item, GENRES))
    && Array.isArray(value.styleTraits) && value.styleTraits.every((item) => isMember(item, STYLE_TRAITS))
    && isFiniteNumber(value.energy)
    && isCredits(value.credits)
    && isLinks(value.links)
    && Array.isArray(value.preferences.preferredTemplates) && value.preferences.preferredTemplates.every((item) => isMember(item, TEMPLATE_IDS))
    && Array.isArray(value.preferences.typography) && value.preferences.typography.every((item) => isMember(item, TYPOGRAPHY_PRESETS))
    && Array.isArray(value.preferences.imageTreatment) && value.preferences.imageTreatment.every((item) => isMember(item, IMAGE_TREATMENTS))
    && isMember(value.preferences.motionIntensity, MOTION_INTENSITIES)
    && (value.preferences.accentColor === null || isString(value.preferences.accentColor));
}

export function isSongIdentityProfile(value: unknown): value is SongIdentityProfile {
  if (!isRecord(value) || !hasVersion(value) || !isRecord(value.provenance) || !isRecord(value.confidence)) return false;
  return isMember(value.primaryMood, MOODS)
    && Array.isArray(value.secondaryMoods) && value.secondaryMoods.every((item) => isMember(item, MOODS))
    && isMember(value.primaryGenre, GENRES)
    && Array.isArray(value.genres) && value.genres.every((item) => isMember(item, GENRES))
    && Array.isArray(value.styleTraits) && value.styleTraits.every((item) => isMember(item, STYLE_TRAITS))
    && isFiniteNumber(value.energy) && value.energy >= 0 && value.energy <= 1
    && isStringArray(value.keywords)
    && (value.provenance.source === "audio-features" || value.provenance.source === "creator-intake")
    && (value.provenance.method === "audio-feature-inference-v1" || value.provenance.method === "controlled-vocabulary-v1")
    && isStringArray(value.provenance.fields)
    && isMember(value.confidence.level, ["low", "medium", "high"])
    && isFiniteNumber(value.confidence.score) && value.confidence.score >= 0 && value.confidence.score <= 1
    && Number.isInteger(value.confidence.signals) && isString(value.confidence.explanation);
}

function isRevisioned(value: unknown): value is Record<string, unknown> & { revision: number } {
  return isRecord(value) && hasVersion(value) && Number.isInteger(value.revision) && (value.revision as number) >= 1;
}

function isDesignContent(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.cover)) return false;
  return ["slug", "title", "creator", "releaseTypeLabel", "description", "synopsis"].every((key) => isString(value[key]))
    && isMember(value.releaseType, ["music", "short-film", "music-video", "trailer", "other"])
    && isString(value.cover.src) && isString(value.cover.alt)
    && isCreatorMedia(value.media)
    && Array.isArray(value.moods) && value.moods.every((item) => isMember(item, MOODS))
    && Array.isArray(value.genres) && value.genres.every((item) => isMember(item, GENRES))
    && isCredits(value.credits) && isLinks(value.links);
}

function isTypography(value: unknown): boolean {
  return isRevisioned(value)
    && isMember(value.preset, TYPOGRAPHY_PRESETS)
    && isMember(value.displayScale, ["compact", "balanced", "dramatic"])
    && isMember(value.bodyMeasure, ["narrow", "balanced", "wide"])
    && (value.headingWeight === 500 || value.headingWeight === 600 || value.headingWeight === 700)
    && (value.bodyWeight === 400 || value.bodyWeight === 500);
}

function isLayout(value: unknown): boolean {
  return isRevisioned(value)
    && isMember(value.variant, ["landscape-led", "performance-led", "artwork-led", "grid-led", "collage-led", "poster-led"])
    && isMember(value.heroAlignment, ["left", "center"])
    && isMember(value.artworkPosition, ["leading", "center", "background"])
    && isMember(value.contentDensity, ["airy", "balanced", "compact"])
    && Array.isArray(value.sectionOrder)
    && value.sectionOrder.length === 5
    && value.sectionOrder.every((item) => isMember(item, ["hero", "media", "story", "credits", "links"]));
}

function isMotion(value: unknown): boolean {
  return isRevisioned(value)
    && isMember(value.preset, ["still", "slow-drift", "gentle-reveal", "rhythmic-rise"])
    && isMember(value.intensity, MOTION_INTENSITIES)
    && isFiniteNumber(value.durationMs) && value.durationMs >= 0
    && isFiniteNumber(value.staggerMs) && value.staggerMs >= 0
    && value.reducedMotionPreset === "still";
}

function isImagery(value: unknown): boolean {
  return isRevisioned(value)
    && isMember(value.treatment, IMAGE_TREATMENTS)
    && isMember(value.crop, ["landscape", "portrait", "square"])
    && isMember(value.overlay, ["none", "soft", "strong"])
    && isMember(value.focalPoint, ["center", "upper-center", "artist"]);
}

export function isDesignSpecification(value: unknown): value is DesignSpecification {
  if (!isRecord(value) || !hasVersion(value) || !isRecord(value.score) || !isRecord(value.tokens)
    || !isRecord(value.responsive) || !isRecord(value.generation)) return false;
  const palette = value.tokens.palette;
  const score = value.score;
  return isString(value.specificationId)
    && isMember(value.templateId, TEMPLATE_IDS)
    && Number.isInteger(value.rank) && (value.rank as number) >= 1 && (value.rank as number) <= TEMPLATE_IDS.length
    && ["songAlignment", "artistPreference", "compatibility", "total"].every((key) => isFiniteNumber(score[key]))
    && isStringArray(value.explanation)
    && isDesignContent(value.content)
    && isMember(value.tokens.spacingScale, ["compact", "balanced", "expansive"])
    && isMember(value.tokens.cornerRadius, ["none", "subtle", "rounded"])
    && isMember(value.tokens.borderStyle, ["none", "hairline"])
    && isRevisioned(palette) && isPalette(palette)
    && isTypography(value.typography) && isLayout(value.layout) && isMotion(value.motion) && isImagery(value.imagery)
    && isMember(value.responsive.mobileStrategy, ["stack-art-first", "stack-story-first", "single-column-focus"])
    && value.responsive.breakpointPx === 768 && value.responsive.navigation === "condensed"
    && isMember(value.responsive.mediaWidth, ["full", "contained"]) && value.responsive.titleScale === "fluid"
    && hasVersion(value.generation) && value.generation.engineVersion === "1.0.0"
    && isMember(value.generation.kind, ["initial", "regeneration"])
    && isString(value.generation.deterministicSeed)
    && isFiniteNumber(value.generation.profileConfidence)
    && isString(value.generation.sourceProjectId);
}

export function isStudioProject(value: unknown): value is StudioProject {
  return isRecord(value) && hasVersion(value) && isString(value.projectId)
    && isCreatorIntake(value.intake)
    && isSongIdentityProfile(value.identity)
    && Array.isArray(value.compositions) && value.compositions.every(isDesignSpecification)
    && (value.selectedSpecificationId === null || isString(value.selectedSpecificationId))
    && Array.isArray(value.lockedTargets) && value.lockedTargets.every((item) => isMember(item, LOCK_KEYS));
}

function validationResult<T>(value: unknown, guard: (candidate: unknown) => candidate is T, label: string): ValidationResult<T> {
  if (guard(value)) return { valid: true, value, issues: [] };
  const issues: ValidationIssue[] = [{ path: "$", message: `Value is not a valid version ${SOUNDFLOW_SCHEMA_VERSION} ${label}.` }];
  return { valid: false, issues };
}

export function validateCreatorIntake(value: unknown): ValidationResult<CreatorIntake> {
  return validationResult(value, isCreatorIntake, "CreatorIntake");
}

export function validateDesignSpecification(value: unknown): ValidationResult<DesignSpecification> {
  return validationResult(value, isDesignSpecification, "DesignSpecification");
}

export function validateSongIdentityProfile(value: unknown): ValidationResult<SongIdentityProfile> {
  return validationResult(value, isSongIdentityProfile, "SongIdentityProfile");
}

export function validateStudioProject(value: unknown): ValidationResult<StudioProject> {
  return validationResult(value, isStudioProject, "StudioProject");
}

export function isPublishedRelease(value: unknown): value is PublishedRelease {
  return isRecord(value)
    && hasVersion(value)
    && isString(value.slug)
    && isString(value.projectId)
    && isString(value.title)
    && isString(value.creator)
    && isString(value.publishedAt)
    && isString(value.updatedAt)
    && isDesignSpecification(value.specification);
}

export function parseStoredPublishedRelease(serialized: string): ValidationResult<PublishedRelease> {
  try {
    return validationResult(JSON.parse(serialized) as unknown, isPublishedRelease, "PublishedRelease");
  } catch {
    return { valid: false, issues: [{ path: "$", message: "Stored release is not valid JSON." }] };
  }
}

export function parseStoredStudioProject(serialized: string): ValidationResult<StudioProject> {
  try {
    return validateStudioProject(JSON.parse(serialized) as unknown);
  } catch {
    return { valid: false, issues: [{ path: "$", message: "Stored project is not valid JSON." }] };
  }
}
