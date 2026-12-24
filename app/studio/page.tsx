import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";

export const metadata: Metadata = {
  title: "SoundFlow Studio — Composition Engine Prototype",
  description:
    "Create a song identity profile, compare visual directions, and generate a responsive release-page composition.",
};

export default function StudioPage() {
  return <StudioWorkspace />;
}
