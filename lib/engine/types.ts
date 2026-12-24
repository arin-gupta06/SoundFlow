export const SOUNDFLOW_SCHEMA_VERSION = 2 as const;

export type SchemaVersion = typeof SOUNDFLOW_SCHEMA_VERSION;
export type TemplateId =
  | "cinematic-landscape"
  | "editorial-performance"
  | "minimal-artwork"
  | "neon-pulse"
  | "analog-collage"
  | "brutalist-poster";

export type LockKey = "palette" | "typography" | "layout" | "motion" | "imagery";
export type Mood =
  | "reflective"
  | "energetic"
  | "intimate"
  | "tense"
  | "hopeful"
  | "playful"
  | "dark"
  | "dreamy"
  | "nostalgic"
  | "minimal";
export type Genre =
  | "ambient"
  | "alternative"
  | "cinematic"
  | "electronic"
  | "folk"
  | "hip-hop"
  | "indie"
  | "jazz"
  | "pop"
  | "r-and-b"
  | "rock"
  | "singer-songwriter";
export type StyleTrait =
  | "atmospheric"
  | "bold"
  | "cinematic"
  | "editorial"
  | "expressive"
  | "intimate"
  | "minimal"
  | "organic"
  | "polished"
  | "textural";
export type ReleaseType = "music" | "short-film" | "music-video" | "trailer" | "other";
export type TypographyPreset = "editorial" | "modern" | "expressive" | "minimal";
export type ImageTreatment = "soft-cinematic" | "natural" | "high-contrast" | "monochrome";
export type LayoutVariant =
  | "landscape-led"
  | "performance-led"
  | "artwork-led"
  | "grid-led"
  | "collage-led"
  | "poster-led";
export type MotionIntensity = "none" | "subtle" | "moderate";
export type MotionPreset = "still" | "slow-drift" | "gentle-reveal" | "rhythmic-rise";
export type MobileStrategy = "stack-art-first" | "stack-story-first" | "single-column-focus";
export type ConfidenceLevel = "low" | "medium" | "high";
export type GenerationKind = "initial" | "regeneration";

export type Palette = {
  schemaVersion: SchemaVersion;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  accent: string;
  border: string;
};

export type Typography = {
  schemaVersion: SchemaVersion;
  revision: number;
  preset: TypographyPreset;
  displayScale: "compact" | "balanced" | "dramatic";
  bodyMeasure: "narrow" | "balanced" | "wide";
  headingWeight: 500 | 600 | 700;
  bodyWeight: 400 | 500;
};

export type Motion = {
  schemaVersion: SchemaVersion;
  revision: number;
  preset: MotionPreset;
  intensity: MotionIntensity;
  durationMs: number;
  staggerMs: number;
  reducedMotionPreset: "still";
};

export type Layout = {
  schemaVersion: SchemaVersion;
  revision: number;
  variant: LayoutVariant;
  heroAlignment: "left" | "center";
  artworkPosition: "leading" | "center" | "background";
  contentDensity: "airy" | "balanced" | "compact";
  sectionOrder: Array<"hero" | "media" | "story" | "credits" | "links">;
};

export type Imagery = {
  schemaVersion: SchemaVersion;
  revision: number;
  treatment: ImageTreatment;
  crop: "landscape" | "portrait" | "square";
  overlay: "none" | "soft" | "strong";
  focalPoint: "center" | "upper-center" | "artist";
};

export type PaletteTarget = Palette & {
  revision: number;
};

export type CreatorCredit = {
  role: string;
  name: string;
};

export type CreatorLink = {
  platform: string;
  url: string;
};

export type AudioMedia = {
  type: "audio";
  src: string;
  title: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  durationSeconds?: number;
  sampleRate?: number;
  channels?: number;
};

export type VideoMedia = {
  type: "video";
  provider: "youtube" | "vimeo";
  embedUrl: string;
  title: string;
};

export type CreatorMedia = AudioMedia | VideoMedia;

export type MediaAnalysis = {
  source: "demo" | "upload" | "url";
  status: "idle" | "analyzing" | "ready" | "metadata-only" | "error";
  durationSeconds: number | null;
  sampleRate: number | null;
  channels: number | null;
  rms: number | null;
  measuredEnergy: number | null;
  brightness: number | null;
  rhythmDensity: number | null;
  dynamicRange: number | null;
  message: string;
};

export type CreatorIntake = {
  schemaVersion: SchemaVersion;
  projectId: string;
  slug: string;
  title: string;
  creator: string;
  releaseType: ReleaseType;
  releaseTypeLabel: string;
  description: string;
  synopsis: string;
  cover: { src: string; alt: string };
  media: CreatorMedia;
  mediaAnalysis?: MediaAnalysis;
  moods: Mood[];
  genres: Genre[];
  styleTraits: StyleTrait[];
  energy: number;
  credits: CreatorCredit[];
  links: CreatorLink[];
  preferences: {
    preferredTemplates: TemplateId[];
    typography: TypographyPreset[];
    imageTreatment: ImageTreatment[];
    motionIntensity: MotionIntensity;
    accentColor: string | null;
  };
};

export type ProfileProvenance = {
  source: "audio-features" | "creator-intake";
  fields: Array<
    | "measuredEnergy"
    | "brightness"
    | "rhythmDensity"
    | "dynamicRange"
    | "moods"
    | "genres"
    | "styleTraits"
    | "energy"
    | "description"
    | "preferences"
  >;
  method: "audio-feature-inference-v1" | "controlled-vocabulary-v1";
};

export type SongIdentityProfile = {
  schemaVersion: SchemaVersion;
  primaryMood: Mood;
  secondaryMoods: Mood[];
  primaryGenre: Genre;
  genres: Genre[];
  styleTraits: StyleTrait[];
  energy: number;
  keywords: string[];
  provenance: ProfileProvenance;
  confidence: {
    level: ConfidenceLevel;
    score: number;
    signals: number;
    explanation: string;
  };
};

export type TemplateDefinition = {
  schemaVersion: SchemaVersion;
  id: TemplateId;
  label: string;
  summary: string;
  compatibleMoods: Mood[];
  compatibleGenres: Genre[];
  styleTraits: StyleTrait[];
  defaultPalette: Palette;
  capabilities: {
    layouts: LayoutVariant[];
    motionPresets: MotionPreset[];
    imageTreatments: ImageTreatment[];
    typographyPresets: TypographyPreset[];
  };
  mobileStrategy: MobileStrategy;
};

export type ScoreBreakdown = {
  songAlignment: number;
  artistPreference: number;
  compatibility: number;
  total: number;
};

export type GenerationMetadata = {
  schemaVersion: SchemaVersion;
  engineVersion: "1.0.0";
  kind: GenerationKind;
  deterministicSeed: string;
  profileConfidence: number;
  sourceProjectId: string;
};

export type DesignContent = {
  slug: string;
  title: string;
  creator: string;
  releaseType: ReleaseType;
  releaseTypeLabel: string;
  description: string;
  synopsis: string;
  cover: { src: string; alt: string };
  media: CreatorMedia;
  moods: Mood[];
  genres: Genre[];
  credits: CreatorCredit[];
  links: CreatorLink[];
};

export type ResponsiveBehavior = {
  mobileStrategy: MobileStrategy;
  breakpointPx: 768;
  navigation: "condensed";
  mediaWidth: "full" | "contained";
  titleScale: "fluid";
};

export type DesignTokens = {
  spacingScale: "compact" | "balanced" | "expansive";
  cornerRadius: "none" | "subtle" | "rounded";
  borderStyle: "none" | "hairline";
  palette: PaletteTarget;
};

export type DesignSpecification = {
  schemaVersion: SchemaVersion;
  specificationId: string;
  templateId: TemplateId;
  rank: number;
  score: ScoreBreakdown;
  explanation: string[];
  content: DesignContent;
  tokens: DesignTokens;
  typography: Typography;
  layout: Layout;
  motion: Motion;
  imagery: Imagery;
  responsive: ResponsiveBehavior;
  generation: GenerationMetadata;
};

export type StudioProject = {
  schemaVersion: SchemaVersion;
  projectId: string;
  intake: CreatorIntake;
  identity: SongIdentityProfile;
  compositions: DesignSpecification[];
  selectedSpecificationId: string | null;
  lockedTargets: LockKey[];
};

export type PublishedRelease = {
  schemaVersion: SchemaVersion;
  slug: string;
  projectId: string;
  title: string;
  creator: string;
  publishedAt: string;
  updatedAt: string;
  specification: DesignSpecification;
};

export type ValidationIssue = {
  path: string;
  message: string;
};

export type ValidationResult<T> =
  | { valid: true; value: T; issues: [] }
  | { valid: false; issues: ValidationIssue[] };
