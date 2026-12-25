import { expect, test } from "@playwright/test";

// jsdom paints nothing: only a real engine can say whether the scrim lies over the video.
test("the lightbox shows a video as bright as the file, not under the scrim", async ({ page }) => {
  await page.goto("/docs/content/image-lightbox", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open Motion" }).click();
  const video = page.getByRole("dialog").locator("video");
  await video.waitFor();
  // A still frame without the native controls, so the screen and the decoded frame hold the same picture.
  await video.evaluate(async (node: HTMLVideoElement) => {
    node.controls = false;
    node.removeAttribute("poster");
    node.pause();
    if (node.readyState < 2) await new Promise((done) => node.addEventListener("loadeddata", done, { once: true }));
    await new Promise((done) => { node.addEventListener("seeked", done, { once: true }); node.currentTime = 1; });
  });
  await page.waitForTimeout(400);
  const file = await video.evaluate((node: HTMLVideoElement) => {
    const canvas = document.createElement("canvas");
    canvas.width = node.videoWidth;
    canvas.height = node.videoHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(node, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    return sum / (data.length / 4);
  });
  const shot = (await video.screenshot()).toString("base64");
  const screen = await page.evaluate(async (png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    return sum / (data.length / 4);
  }, shot);
  expect(file, "the sample frame is not black, so dimming would show").toBeGreaterThan(30);
  // Under the 90% scrim it kept a tenth of this; colour management alone moves it a few percent.
  expect(screen).toBeGreaterThan(file * 0.85);
});
