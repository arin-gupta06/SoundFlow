import type { Metadata } from "next";
import { LocalPreviewPage } from "@/components/renderer/local-preview-page";

export const metadata: Metadata = {
  title: "Local Composition Preview — SoundFlow",
  description: "A local preview of the selected SoundFlow Design Specification.",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  return <LocalPreviewPage />;
}
