import { SOUNDFLOW_SCHEMA_VERSION } from "./types";
import type { TemplateDefinition, TemplateId } from "./types";

export const TEMPLATE_REGISTRY: Readonly<Record<TemplateId, TemplateDefinition>> = {
  "cinematic-landscape": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "cinematic-landscape",
    label: "Cinematic Landscape",
    summary: "A wide, atmospheric composition that treats artwork as an immersive world.",
    compatibleMoods: ["reflective", "tense", "hopeful", "dark", "dreamy", "nostalgic"],
    compatibleGenres: ["ambient", "cinematic", "electronic", "indie", "rock"],
    styleTraits: ["atmospheric", "cinematic", "textural", "bold"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#101018",
      surface: "#1B1B28",
      text: "#F6F3FA",
      mutedText: "#B7B1C2",
      accent: "#A78BFA",
      border: "#383447",
    },
    capabilities: {
      layouts: ["landscape-led", "artwork-led"],
      motionPresets: ["slow-drift", "gentle-reveal", "still"],
      imageTreatments: ["soft-cinematic", "high-contrast", "natural"],
      typographyPresets: ["editorial", "modern"],
    },
    mobileStrategy: "stack-art-first",
  },
  "editorial-performance": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "editorial-performance",
    label: "Editorial Performance",
    summary: "A story-forward composition with expressive type and a strong performer presence.",
    compatibleMoods: ["energetic", "intimate", "hopeful", "playful", "nostalgic", "reflective"],
    compatibleGenres: ["alternative", "folk", "hip-hop", "jazz", "pop", "r-and-b", "rock", "singer-songwriter"],
    styleTraits: ["editorial", "expressive", "organic", "bold"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#181411",
      surface: "#27211C",
      text: "#FFF8EE",
      mutedText: "#C9BBAA",
      accent: "#F59E72",
      border: "#493C31",
    },
    capabilities: {
      layouts: ["performance-led", "artwork-led"],
      motionPresets: ["rhythmic-rise", "gentle-reveal", "still"],
      imageTreatments: ["natural", "high-contrast", "monochrome"],
      typographyPresets: ["expressive", "editorial", "modern"],
    },
    mobileStrategy: "stack-story-first",
  },
  "minimal-artwork": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "minimal-artwork",
    label: "Minimal Artwork",
    summary: "A quiet, precise composition that gives the cover and essential release details room to breathe.",
    compatibleMoods: ["minimal", "intimate", "reflective", "dreamy", "dark"],
    compatibleGenres: ["ambient", "electronic", "indie", "jazz", "r-and-b", "singer-songwriter"],
    styleTraits: ["minimal", "polished", "intimate", "atmospheric"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#121212",
      surface: "#1D1D1D",
      text: "#F5F5F2",
      mutedText: "#ACACA5",
      accent: "#D4D4C7",
      border: "#363633",
    },
    capabilities: {
      layouts: ["artwork-led"],
      motionPresets: ["gentle-reveal", "still"],
      imageTreatments: ["natural", "monochrome", "soft-cinematic"],
      typographyPresets: ["minimal", "modern"],
    },
    mobileStrategy: "single-column-focus",
  },
  "neon-pulse": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "neon-pulse",
    label: "Neon Pulse",
    summary: "A high-energy club-grid composition with electric type, hard edges, and luminous accents.",
    compatibleMoods: ["energetic", "tense", "dark", "playful", "hopeful"],
    compatibleGenres: ["electronic", "hip-hop", "pop", "rock", "r-and-b"],
    styleTraits: ["bold", "expressive", "polished", "cinematic"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#07070B",
      surface: "#11111B",
      text: "#F4F7FF",
      mutedText: "#979BB4",
      accent: "#B6FF38",
      border: "#292A40",
    },
    capabilities: {
      layouts: ["grid-led", "artwork-led"],
      motionPresets: ["rhythmic-rise", "gentle-reveal", "still"],
      imageTreatments: ["high-contrast", "monochrome", "natural"],
      typographyPresets: ["modern", "expressive", "minimal"],
    },
    mobileStrategy: "single-column-focus",
  },
  "analog-collage": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "analog-collage",
    label: "Analog Collage",
    summary: "A warm, tactile cut-paper composition with layered photographs, serif type, and handmade rhythm.",
    compatibleMoods: ["nostalgic", "intimate", "hopeful", "playful", "reflective", "dreamy"],
    compatibleGenres: ["folk", "indie", "alternative", "jazz", "pop", "singer-songwriter"],
    styleTraits: ["organic", "textural", "editorial", "expressive"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#E7DCC8",
      surface: "#F5EDDE",
      text: "#24211D",
      mutedText: "#6E6559",
      accent: "#D9482B",
      border: "#B8A98F",
    },
    capabilities: {
      layouts: ["collage-led", "artwork-led"],
      motionPresets: ["gentle-reveal", "slow-drift", "still"],
      imageTreatments: ["natural", "soft-cinematic", "monochrome"],
      typographyPresets: ["editorial", "expressive"],
    },
    mobileStrategy: "stack-story-first",
  },
  "brutalist-poster": {
    schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
    id: "brutalist-poster",
    label: "Brutalist Poster",
    summary: "A loud editorial poster with oversized typography, raw borders, and uncompromising contrast.",
    compatibleMoods: ["energetic", "tense", "dark", "playful", "minimal"],
    compatibleGenres: ["rock", "hip-hop", "electronic", "alternative", "pop"],
    styleTraits: ["bold", "expressive", "minimal", "editorial"],
    defaultPalette: {
      schemaVersion: SOUNDFLOW_SCHEMA_VERSION,
      background: "#F2F0E9",
      surface: "#FFFFFF",
      text: "#0A0A0A",
      mutedText: "#55524C",
      accent: "#FF3D00",
      border: "#0A0A0A",
    },
    capabilities: {
      layouts: ["poster-led", "artwork-led"],
      motionPresets: ["still", "gentle-reveal", "rhythmic-rise"],
      imageTreatments: ["high-contrast", "monochrome", "natural"],
      typographyPresets: ["expressive", "modern", "minimal"],
    },
    mobileStrategy: "single-column-focus",
  },
};

export const TEMPLATE_IDS: TemplateId[] = [
  "cinematic-landscape",
  "editorial-performance",
  "minimal-artwork",
  "neon-pulse",
  "analog-collage",
  "brutalist-poster",
];

export function getTemplate(templateId: TemplateId): TemplateDefinition {
  return TEMPLATE_REGISTRY[templateId];
}

export function listTemplates(): TemplateDefinition[] {
  return TEMPLATE_IDS.map((id) => TEMPLATE_REGISTRY[id]);
}
