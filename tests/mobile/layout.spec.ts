import { expect, test } from "@playwright/test";

for (const path of [
  "/",
  "/#homebrew-tools",
  "/#neovim-plugins",
  "/#public-templates",
  "/plugins/slides.nvim/",
  "/tools/deadwood/",
  "/tools/crap/",
  "/plugins/waystone.nvim/",
]) {
  test(path + " fits the viewport", async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
    expect(await page.locator("body").innerText()).not.toMatch(/vv\d/i);
    await expect(page.locator('a[href^="/skills/"]')).toHaveCount(0);
  });
}

test("featured stories lead directly to the tool index", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("main h2").allTextContents()).toEqual([
    "Deadwood",
    "CRAP",
    "Waystone",
    "Tool index",
  ]);
  await expect(page.getByRole("navigation").getByRole("link")).toHaveText(["Tool index", "GitHub"]);
});

for (const path of ["/tools/deadwood/", "/tools/crap/", "/plugins/waystone.nvim/"]) {
  test(path + " keeps installation and documentation together", async ({ page }) => {
    await page.goto(path);
    expect(await page.getByRole("heading", { name: "Test Bench" }).count()).toBe(0);
    await expect(page.locator("main header [data-copy]").first()).toBeVisible();
    if (path.startsWith("/tools/")) {
      await expect(page.locator("video")).toBeVisible();
      await expect(page.getByText("Transcript", { exact: true })).toBeVisible();
    }
    await expect(page.locator(".readme-content")).toBeVisible();
    await page.getByRole("navigation").getByRole("link", { name: "Tool index" }).click();
    await expect(page.getByRole("searchbox")).toBeInViewport();
  });
}

test("the index searches and filters, including empty results", async ({ page }) => {
  await page.goto("/#index");
  await page
    .getByRole("combobox", { name: "Collection", exact: true })
    .selectOption("neovim-plugins");
  const search = page.getByRole("searchbox");
  await search.fill("waystone");
  await expect(page.locator(".collection:visible .index-row:visible")).toHaveCount(1);
  await search.fill("no-matching-tool");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".collection:visible")).toHaveCount(3);
  await page.getByRole("link", { name: /waystone.nvim.*persistent/ }).click();
  await expect(page.locator("h1").first()).toHaveText("waystone.nvim");
});

test("featured links work without scripting", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Calculate code risk/ })).toHaveAttribute(
    "href",
    "/tools/crap/",
  );
  await expect(page.getByRole("link", { name: /Navigate a project/ })).toHaveAttribute(
    "href",
    "/plugins/waystone.nvim/",
  );
  await page.getByRole("link", { name: /Explore Deadwood/ }).click();
  await expect(page).toHaveURL(/\/tools\/deadwood\//);
  await context.close();
});

test("missing pages offer a way back to search", async ({ page }) => {
  await page.goto("/404.html");
  await page.getByRole("link", { name: /Search the tool index/ }).click();
  await expect(page.getByRole("searchbox")).toBeInViewport();
});

test("cover shortcuts select a collection and focus search", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-collection="neovim-plugins"]').click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await expect(page.locator(".collection:visible")).toHaveCount(1);
  await expect(page.locator("#neovim-plugins")).toBeVisible();
});

test("skip link has dark text when focused", async ({ page }) => {
  await page.goto("/");
  await page.locator(".skip").focus();
  await expect(page.locator(".skip")).toBeFocused();
  await expect(page.locator(".skip")).toHaveCSS("color", "rgb(26, 25, 23)");
});

test("install button has a dark keyboard focus ring on paper", async ({ page }) => {
  await page.goto("/tools/deadwood/");
  await page.keyboard.press("Tab");
  const copy = page.locator(".copy-btn").first();
  await copy.focus();
  await expect(copy).toHaveCSS("outline-color", "rgb(0, 95, 100)");
});

test("repeat shortcut returns to the index with the new filter", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-collection="neovim-plugins"]').click();
  await expect(page.getByRole("searchbox")).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator('[data-collection="homebrew-tools"]').click();
  await expect(page.locator("#collection")).toHaveValue("homebrew-tools");
  await expect(page.getByRole("searchbox")).toBeInViewport();
});

test("chapter clicks wait for metadata and only seek to the last selection", async ({ page }) => {
  await page.goto("/tools/deadwood/");
  await page.locator(".chapters").waitFor();
  const seeks = await page.locator("video").evaluate((video: HTMLVideoElement) => {
    const writes: number[] = [];
    let ready = false;
    Object.defineProperties(video, {
      readyState: { get: () => Number(ready) },
      currentTime: {
        set: (value: number) => {
          writes.push(value);
        },
        get: () => 0,
      },
      play: { value: async () => {} },
    });
    const buttons = document.querySelectorAll<HTMLButtonElement>(".chapters button");
    buttons[1].click();
    buttons[2].click();
    const before = writes.slice();
    ready = true;
    video.dispatchEvent(new Event("loadedmetadata"));
    return { before, writes, target: Number(buttons[2].dataset.start) };
  });
  expect(seeks.before).toEqual([]);
  expect(seeks.writes).toEqual([seeks.target]);
});

test("chapter highlight tolerates a seek rounded down to the previous frame", async ({ page }) => {
  await page.goto("/tools/deadwood/");
  const chapter = page.locator(".chapters button").nth(2);
  await chapter.waitFor();
  await chapter.evaluate((button) => {
    const video = document.querySelector("video")!;
    const start = Number(button.dataset.start);
    Object.defineProperty(video, "currentTime", { value: start - 0.015 });
    video.dispatchEvent(new Event("seeked"));
  });
  await expect(chapter).toHaveAttribute("aria-current", "true");
});
