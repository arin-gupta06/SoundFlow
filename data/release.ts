export type ReleaseTheme = {
  mood: string;
  palette: {
    background: string;
    surface: string;
    text: string;
    mutedText: string;
    accent: string;
    border: string;
  };
  typographyPreset: "editorial" | "modern";
  imageTreatment: "soft-cinematic" | "natural";
  layoutVariant: "artwork-led" | "minimal";
};

export type AudioMedia = {
  type: "audio";
  src: string;
  title: string;
};

export type VideoMedia = {
  type: "video";
  provider: "youtube" | "vimeo";
  embedUrl: string;
  title: string;
};

export type ReleaseMedia = AudioMedia | VideoMedia;

export type Release = {
  slug: string;
  title: string;
  creator: string;
  releaseType: "music" | "short-film";
  releaseTypeLabel: string;
  description: string;
  cover: {
    src: string;
    alt: string;
  };
  moods: string[];
  media: ReleaseMedia;
  credits: Array<{
    role: string;
    name: string;
  }>;
  links: Array<{
    platform: string;
    url: string;
  }>;
  theme: ReleaseTheme;
};

export const release: Release = {
  slug: "midnight-echoes",
  title: "Midnight Echoes",
  creator: "ArinVerse",
  releaseType: "music",
  releaseTypeLabel: "New single",
  description:
    "A journey through silence and thoughts, where music meets imagination. Headphones recommended.",
  cover: {
    src: "/images/midnight-echoes-cover.svg",
    alt: "Midnight Echoes cover artwork: a luminous moon above flowing violet sound waves",
  },
  moods: ["Dreamy", "Reflective"],
  media: {
    type: "audio",
    src: "/audio/midnight-echoes-demo.wav",
    title: "Midnight Echoes",
  },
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
  theme: {
    mood: "reflective",
    palette: {
      background: "#111116",
      surface: "#1A1A22",
      text: "#F5F3F8",
      mutedText: "#B8B4C2",
      accent: "#A78BFA",
      border: "#34313F",
    },
    typographyPreset: "editorial",
    imageTreatment: "soft-cinematic",
    layoutVariant: "artwork-led",
  },
};
