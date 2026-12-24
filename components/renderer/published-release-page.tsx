"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { parseStoredPublishedRelease } from "@/lib/engine";
import type { PublishedRelease } from "@/lib/engine";
import { SpecReleasePage } from "./spec-release-page";
import styles from "./published-release-page.module.css";

const PUBLISHED_PREFIX = "soundflow:published:v1:";

type PublishedState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; release: PublishedRelease };

export function PublishedReleasePage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [state, setState] = useState<PublishedState>({ status: "loading" });

  useEffect(() => {
    if (!slug) {
      setState({ status: "missing" });
      return;
    }

    const serialized = window.localStorage.getItem(`${PUBLISHED_PREFIX}${slug}`);
    if (!serialized) {
      setState({ status: "missing" });
      return;
    }

    const parsed = parseStoredPublishedRelease(serialized);
    if (!parsed.valid) {
      setState({ status: "missing" });
      return;
    }

    document.title = `${parsed.value.title} — ${parsed.value.creator} | SoundFlow`;
    setState({ status: "ready", release: parsed.value });
  }, [slug]);

  if (state.status === "loading") {
    return (
      <main className={styles.statePage}>
        <span className={styles.loader} aria-hidden="true" />
        <p>Loading published release…</p>
      </main>
    );
  }

  if (state.status === "missing") {
    return (
      <main className={styles.statePage}>
        <span className={styles.stateCode}>RELEASE / NOT FOUND</span>
        <h1>This release is not published.</h1>
        <p>It may have been unpublished, or it exists in a different browser.</p>
        <a href="/studio">Open Creator Studio</a>
      </main>
    );
  }

  const publishedDate = new Date(state.release.publishedAt).toLocaleDateString("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <>
      <div className={styles.publishedNotice}>
        <span><i aria-hidden="true" /> Published locally · {publishedDate}</span>
        <a href="/studio">Customize in Studio</a>
      </div>
      <SpecReleasePage specification={state.release.specification} />
    </>
  );
}
