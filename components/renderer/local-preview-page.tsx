"use client";

import { useEffect, useState } from "react";
import { parseStoredStudioProject } from "@/lib/engine";
import type { DesignSpecification } from "@/lib/engine";
import { SpecReleasePage } from "./spec-release-page";
import styles from "./local-preview-page.module.css";

const STORAGE_KEY = "soundflow:studio:v1";

type PreviewState =
  | { status: "loading" }
  | { status: "missing"; message: string }
  | { status: "ready"; specification: DesignSpecification };

export function LocalPreviewPage() {
  const [state, setState] = useState<PreviewState>({ status: "loading" });

  useEffect(() => {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      setState({ status: "missing", message: "No local Studio project was found." });
      return;
    }

    const parsed = parseStoredStudioProject(serialized);
    if (!parsed.valid) {
      setState({ status: "missing", message: "The saved Studio project could not be validated." });
      return;
    }

    const specification = parsed.value.compositions.find(
      (item) => item.specificationId === parsed.value.selectedSpecificationId,
    ) ?? parsed.value.compositions[0];

    if (!specification) {
      setState({ status: "missing", message: "Generate and select a composition before opening a preview." });
      return;
    }

    document.title = `${specification.content.title} — Local SoundFlow Preview`;
    setState({ status: "ready", specification });
  }, []);

  if (state.status === "loading") {
    return (
      <main className={styles.statePage}>
        <span className={styles.loader} aria-hidden="true" />
        <p>Resolving Design Specification…</p>
      </main>
    );
  }

  if (state.status === "missing") {
    return (
      <main className={styles.statePage}>
        <span className={styles.stateCode}>PREVIEW / UNAVAILABLE</span>
        <h1>Nothing to render yet.</h1>
        <p>{state.message}</p>
        <a href="/studio">Open Creator Studio</a>
      </main>
    );
  }

  return (
    <>
      <div className={styles.previewNotice}>
        <span><i aria-hidden="true" /> Local preview · Not published</span>
        <a href="/studio">Back to Studio</a>
      </div>
      <SpecReleasePage specification={state.specification} />
    </>
  );
}
