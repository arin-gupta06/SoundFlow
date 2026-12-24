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

const baseUrl = "http://127.0.0.1:3005";
await page.goto(`${baseUrl}/studio`, { waitUntil: "networkidle" });
await page.evaluate(() => {
  localStorage.clear();
  indexedDB.deleteDatabase("soundflow-media");
});
await page.reload({ waitUntil: "networkidle" });

// 1. Upload Quiet River.wav
await page.locator('input[type="file"]').setInputFiles(
  resolve(".verification/Quiet River.wav"),
);
await page.waitForFunction(() => {
  const raw = localStorage.getItem("soundflow:studio:v1");
  if (!raw) return false;
  const project = JSON.parse(raw);
  return project?.intake?.mediaAnalysis?.status === "ready" && project?.intake?.title === "Quiet River";
}, null, { timeout: 20000 });

const quietState = await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem("soundflow:studio:v1"));
  const top = p.compositions.find((c) => c.specificationId === p.selectedSpecificationId) ?? p.compositions[0];
  return {
    title: p.intake.title,
    slug: p.intake.slug,
    analysis: p.intake.mediaAnalysis,
    provenance: p.identity.provenance,
    primaryMood: p.identity.primaryMood,
    primaryGenre: p.identity.primaryGenre,
    topTemplate: top.templateId,
    palette: top.tokens.palette,
    typography: top.typography,
    layout: top.layout,
    motion: top.motion,
    imagery: top.imagery,
  };
});

// 2. Test manual title preservation + "Use song title" button
const titleInput = page.locator('input[placeholder="Untitled release"]');
await titleInput.fill("Custom Manual Title");
await page.locator('input[type="file"]').setInputFiles(
  resolve(".verification/Neon Storm.wav"),
);
await page.waitForFunction(() => {
  const raw = localStorage.getItem("soundflow:studio:v1");
  if (!raw) return false;
  const project = JSON.parse(raw);
  return project?.intake?.media?.fileName === "Neon Storm.wav" && project?.intake?.mediaAnalysis?.status === "ready";
}, null, { timeout: 20000 });

const preservedTitle = await titleInput.inputValue();
const useSongTitleBtn = page.getByRole("button", { name: /Use song title/ });
const hasUseSongTitleBtn = await useSongTitleBtn.isVisible();
await useSongTitleBtn.click();
await page.waitForFunction(() => {
  const raw = localStorage.getItem("soundflow:studio:v1");
  if (!raw) return false;
  const project = JSON.parse(raw);
  return project?.intake?.title === "Neon Storm" && project?.intake?.slug === "neon-storm";
}, null, { timeout: 10000 });

const neonState = await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem("soundflow:studio:v1"));
  const top = p.compositions.find((c) => c.specificationId === p.selectedSpecificationId) ?? p.compositions[0];
  return {
    title: p.intake.title,
    slug: p.intake.slug,
    analysis: p.intake.mediaAnalysis,
    provenance: p.identity.provenance,
    primaryMood: p.identity.primaryMood,
    primaryGenre: p.identity.primaryGenre,
    topTemplate: top.templateId,
    palette: top.tokens.palette,
    typography: top.typography,
    layout: top.layout,
    motion: top.motion,
    imagery: top.imagery,
  };
});

// 3. Verify step 2 & step 3 UI, local publishing, and audio playback for Neon Storm
await page.getByRole("button", { name: /02.*Song identity/ }).click();
await page.waitForTimeout(200);
const identityHasAudioSource = await page.getByText("Audio features").isVisible();

await page.getByRole("button", { name: /03.*Compose/ }).click();
await page.waitForTimeout(200);
await page.getByRole("button", { name: "Publish release" }).click();
await page.getByRole("button", { name: "Update release" }).waitFor({ timeout: 10000 });

const releasePage = await context.newPage();
await releasePage.goto(`${baseUrl}/release/neon-storm`, { waitUntil: "networkidle" });
await releasePage.getByRole("heading", { name: "Neon Storm", level: 1 }).waitFor({ timeout: 10000 });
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

const summary = {
  quietState,
  preservedTitle,
  hasUseSongTitleBtn,
  neonState,
  identityHasAudioSource,
  playback,
  errors,
};
console.log(JSON.stringify(summary, null, 2));
await browser.close();

const failed =
  quietState.title !== "Quiet River" ||
  quietState.slug !== "quiet-river" ||
  quietState.provenance.source !== "audio-features" ||
  quietState.analysis.brightness === null ||
  quietState.analysis.rhythmDensity === null ||
  quietState.analysis.dynamicRange === null ||
  preservedTitle !== "Custom Manual Title" ||
  !hasUseSongTitleBtn ||
  neonState.title !== "Neon Storm" ||
  neonState.slug !== "neon-storm" ||
  neonState.provenance.source !== "audio-features" ||
  quietState.topTemplate === neonState.topTemplate ||
  quietState.primaryMood === neonState.primaryMood ||
  quietState.palette.accent === neonState.palette.accent ||
  !identityHasAudioSource ||
  !playback.playing ||
  playback.currentTime <= 0.2 ||
  errors.length > 0;

process.exit(failed ? 1 : 0);

