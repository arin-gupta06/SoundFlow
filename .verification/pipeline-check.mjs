import { chromium } from "playwright";
import { resolve } from "node:path";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: true,
  args: ["--autoplay-policy=no-user-gesture-required"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});

await page.goto("http://127.0.0.1:3001/studio", { waitUntil: "networkidle" });
await page.evaluate(() => {
  localStorage.clear();
  indexedDB.deleteDatabase("soundflow-media");
});
await page.reload({ waitUntil: "networkidle" });

const sourceCard = await page.getByText("B / Song source").isVisible();
await page.locator('input[type="file"]').setInputFiles(
  resolve("public/audio/midnight-echoes-demo.wav"),
);
await page.waitForFunction(
  () => document.body.innerText.includes("Decoded 0:32"),
  null,
  { timeout: 30000 },
);
await page.waitForFunction(() => {
  const project = JSON.parse(localStorage.getItem("soundflow:studio:v1"));
  return project?.intake?.mediaAnalysis?.status === "ready";
}, null, { timeout: 10000 });
const uploadAnalysis = await page.evaluate(() => {
  const project = JSON.parse(localStorage.getItem("soundflow:studio:v1"));
  return {
    source: project.intake.mediaAnalysis.source,
    status: project.intake.mediaAnalysis.status,
    duration: project.intake.mediaAnalysis.durationSeconds,
    sampleRate: project.intake.mediaAnalysis.sampleRate,
    channels: project.intake.mediaAnalysis.channels,
    rms: project.intake.mediaAnalysis.rms,
    measuredEnergy: project.intake.mediaAnalysis.measuredEnergy,
    mediaSrc: project.intake.media.src,
    energy: project.intake.energy,
  };
});

await page.getByRole("button", { name: "Analyse release" }).click();
await page.getByRole("button", { name: "Enter composition" }).waitFor({ timeout: 15000 });
const identity = await page.evaluate(() => ({
  audioEvidence: document.body.innerText.includes("Waveform measured"),
  candidateLabel: document.body.innerText.includes("RANKED / 06 CANDIDATES"),
}));
await page.getByRole("button", { name: "Enter composition" }).click();
await page.waitForTimeout(600);

const directions = await page.locator('button[class*="directionCard"]').count();
const templateLabels = await page.locator('button[class*="directionCard"] h3').allInnerTexts();

for (const label of ["Neon Pulse", "Analog Collage", "Brutalist Poster"]) {
  await page.getByRole("button", { name: new RegExp(label) }).click();
  await page.waitForTimeout(200);
  const previewClass = await page.locator('[class*="previewPage"]').getAttribute("class");
  if (!previewClass.includes(label.toLowerCase().replaceAll(" ", "_"))) {
    throw new Error(`Preview did not switch to ${label}: ${previewClass}`);
  }
}

await page.getByRole("button", { name: /Brutalist Poster/ }).click();
await page.getByRole("button", { name: "Publish release" }).click();
await page.getByRole("button", { name: "Update release" }).waitFor({ timeout: 10000 });
const publishState = await page.evaluate(() => {
  const state = JSON.parse(localStorage.getItem("soundflow:publication-state:v1:midnight-echoes"));
  const release = JSON.parse(localStorage.getItem("soundflow:published:v1:midnight-echoes"));
  return {
    status: state.status,
    slug: state.publishedSlug,
    template: release.specification.templateId,
    mediaSrc: release.specification.content.media.src,
    publishedUrl: release.slug,
  };
});

await page.screenshot({ path: ".verification/pipeline-studio-six.png", fullPage: true });

const releasePage = await context.newPage();
await releasePage.goto("http://127.0.0.1:3001/release/midnight-echoes", { waitUntil: "networkidle" });
await releasePage.getByRole("heading", { name: "Midnight Echoes", level: 1 }).waitFor();
const published = await releasePage.evaluate(() => ({
  title: document.querySelector("h1").textContent,
  templateClass: document.querySelector('[class*="release"]').className,
  publishedNotice: document.body.innerText.toLowerCase().includes("published locally"),
  audio: Boolean(document.querySelector("audio")),
  viewport: innerWidth,
  docWidth: document.documentElement.scrollWidth,
}));
await releasePage.locator("#listen").scrollIntoViewIfNeeded();
console.log("LISTEN TEXT", (await releasePage.locator("#listen").innerText()).slice(0, 1200));
console.log("BUTTONS", await releasePage.getByRole("button").allInnerTexts());
console.log("BUTTON HTML", await releasePage.locator("button").evaluateAll(nodes => nodes.map(n => n.outerHTML)));
await releasePage.waitForFunction(() => {
  const audio = document.querySelector("audio");
  return audio && Number.isFinite(audio.duration) && audio.duration > 0;
}, null, { timeout: 15000 });
await releasePage.getByRole("button", { name: /Play/ }).click();
await releasePage.waitForFunction(() => {
  const audio = document.querySelector("audio");
  return audio && !audio.paused && audio.currentTime > 0.2;
}, null, { timeout: 15000 });
const playback = await releasePage.locator("audio").evaluate((audio) => ({
  duration: audio.duration,
  currentTime: audio.currentTime,
  playing: !audio.paused,
}));
await releasePage.screenshot({ path: ".verification/pipeline-published-desktop.png", fullPage: true });
await releasePage.reload({ waitUntil: "networkidle" });
const persistedTitle = await releasePage.locator("h1").innerText();

await releasePage.setViewportSize({ width: 390, height: 844 });
await releasePage.reload({ waitUntil: "networkidle" });
const mobile = await releasePage.evaluate(() => ({
  viewport: innerWidth,
  docWidth: document.documentElement.scrollWidth,
  h1: document.querySelector("h1").textContent,
}));
await releasePage.screenshot({ path: ".verification/pipeline-published-mobile.png", fullPage: true });

await page.bringToFront();
await page.getByRole("button", { name: "Unpublish" }).click();
await page.getByRole("button", { name: "Publish release" }).waitFor({ timeout: 10000 });
await releasePage.reload({ waitUntil: "networkidle" });
const missingAfterUnpublish = await releasePage.getByText("This release is not published.").isVisible();

const result = {
  sourceCard,
  uploadAnalysis,
  identity,
  directions,
  templateLabels,
  publishState,
  published,
  playback,
  persistedTitle,
  mobile,
  missingAfterUnpublish,
  errors,
};
console.log(JSON.stringify(result, null, 2));
await browser.close();

const failed =
  !sourceCard ||
  uploadAnalysis.source !== "upload" || uploadAnalysis.status !== "ready" ||
  uploadAnalysis.duration !== 32 || uploadAnalysis.sampleRate !== 44100 ||
  uploadAnalysis.channels !== 2 || uploadAnalysis.rms <= 0 ||
  uploadAnalysis.measuredEnergy <= 0 || !uploadAnalysis.mediaSrc.startsWith("idb://") ||
  !identity.audioEvidence || !identity.candidateLabel || directions !== 6 ||
  !["Neon Pulse", "Analog Collage", "Brutalist Poster"].every((label) => templateLabels.includes(label)) ||
  publishState.status !== "published" || publishState.slug !== "midnight-echoes" ||
  publishState.template !== "brutalist-poster" || !publishState.mediaSrc.startsWith("idb://") ||
  published.title !== "Midnight Echoes" || !published.templateClass.includes("brutalist_poster") ||
  !published.publishedNotice || !published.audio || published.docWidth > published.viewport ||
  playback.duration !== 32 || playback.currentTime <= 0.2 || !playback.playing ||
  persistedTitle.toLowerCase() !== "midnight echoes" || mobile.docWidth > mobile.viewport ||
  !missingAfterUnpublish || errors.length > 0;

process.exit(failed ? 1 : 0);
