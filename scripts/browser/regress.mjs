// Replays the F-012 review findings (T-090) in the installed Chrome against a running production build:
//   node scripts/browser/regress.mjs http://localhost:3000
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` | ${detail}` : ""}`);
};
const wait = (page, ms) => page.waitForTimeout(ms);
const open = async (path = "/", { width = 1280, height = 800, skipIntro = true, ...rest } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, ...rest });
  if (skipIntro) await context.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
  const page = await context.newPage();
  page.on("pageerror", (error) => check("no page error", false, String(error)));
  await page.goto(base + path, { waitUntil: "load" });
  await wait(page, 700);
  return { context, page };
};
const hidden = (page, scope) =>
  page.$$eval(`${scope} [data-rise], ${scope} [data-pop], ${scope} [data-sticker], ${scope} [data-land]`, (els) =>
    els.filter((el) => el.offsetParent !== null && Number(getComputedStyle(el).opacity) < 0.99).length,
  );

{
  const { context, page } = await open();
  await page.click("header a[href='#contact']");
  await wait(page, 4200);
  check("1 Let's talk leaves nothing hidden in the footer", (await hidden(page, "#contact")) === 0, `${await hidden(page, "#contact")} hidden`);
  check("1 focus moved to the footer", (await page.evaluate(() => document.activeElement?.id)) === "contact");
  await context.close();
}
{
  const { context, page } = await open();
  await page.focus("#questions summary");
  await wait(page, 300);
  check("1 focusing a control shows its whole section", (await hidden(page, "#questions")) === 0);
  await context.close();
}
{
  const { context, page } = await open();
  await page.click("a[href='#work']:visible");
  await wait(page, 2200);
  await page.click("#work article a");
  await page.waitForURL("**/work/**");
  await wait(page, 900);
  await page.goBack();
  await wait(page, 1500);
  check("2 one Back returns to home", new URL(page.url()).pathname === "/" && (await page.isVisible("#work-title")), page.url());
  await context.close();
}
{
  const { context, page } = await open();
  await page.evaluate(() => document.querySelector("#work article a").scrollIntoView({ block: "center" }));
  await wait(page, 500);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 260);
  await wait(page, 60);
  await page.evaluate(() => document.querySelector("#work article a").click());
  await page.waitForURL("**/work/**");
  await wait(page, 1200);
  const y = await page.evaluate(() => scrollY);
  check("3 case page opens at the top after a wheel glide", y < 4, `scrollY ${y}`);
  await context.close();
}
{
  const { context, page } = await open("/", { skipIntro: false });
  const during = await page.evaluate(() => getComputedStyle(document.querySelector(".intro-overlay")).display);
  await wait(page, 3600);
  const after = await page.evaluate(() => getComputedStyle(document.querySelector(".intro-overlay")).display);
  check("4 intro plays once and lifts", during === "flex" && after === "none", `${during} -> ${after}`);
  check("4 hero settled after the intro", (await hidden(page, "#top")) === 0);
  await page.evaluate(() => document.querySelector("#work article a").scrollIntoView({ block: "center" }));
  await wait(page, 1200);
  const from = await page.evaluate(() => scrollY);
  await page.click("#work article a");
  await page.waitForURL("**/work/**");
  await wait(page, 900);
  await page.goBack();
  await wait(page, 1600);
  const back = await page.evaluate(() => scrollY);
  check("5 Back restores the scroll position", Math.abs(back - from) < 60, `${Math.round(from)} -> ${Math.round(back)}`);
  await context.close();
}
{
  const { context, page } = await open("/work/marketiv", { width: 390, height: 800 });
  await page.click("a[href='/#work']");
  await wait(page, 1800);
  await page.evaluate(() => scrollTo(0, 0));
  await wait(page, 500);
  await page.click("header button:has-text('Menu')");
  await wait(page, 900);
  await page.goBack();
  await wait(page, 1200);
  const state = await page.evaluate(() => ({ path: location.pathname, overflow: document.documentElement.style.overflow, open: !!document.querySelector("dialog[open]") }));
  await page.mouse.move(195, 400);
  await page.mouse.wheel(0, 600);
  await wait(page, 1200);
  const y = await page.evaluate(() => scrollY);
  check("6 leaving with the menu open does not lock the next page", state.path === "/work/marketiv" && !state.open && y > 100, `${JSON.stringify(state)} y=${y}`);
  await context.close();
}
{
  const { context, page } = await open("/work/marketiv");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await wait(page, 900);
  await page.click("footer a[href$='#top']");
  await wait(page, 2200);
  const at = await page.evaluate(() => [location.pathname, Math.round(scrollY)]);
  check("7 Back to top stays on the case study", at[0] === "/work/marketiv" && at[1] < 40, at.join(" "));
  await context.close();
}
{
  const { context, page } = await open("/", { width: 390, height: 800 });
  const menu = "header button:has-text('Menu')";
  await page.click(menu);
  await wait(page, 250);
  await page.keyboard.press("Escape");
  await wait(page, 150);
  await page.click(menu);
  await wait(page, 1600);
  const dim = await page.$$eval("dialog[open] [data-item]", (els) => els.filter((el) => Number(getComputedStyle(el).opacity) < 0.99 || Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42) > 0.5).length);
  check("9 reopening the menu fast ends fully visible", dim === 0, `${dim} dim items`);
  await context.close();
}
{
  const { context, page } = await open("/", { width: 1024, height: 800 });
  await page.evaluate(() => document.querySelector("#work ul").scrollIntoView());
  await wait(page, 1600);
  await page.evaluate(() => scrollBy(0, 700));
  await wait(page, 1600);
  await page.setViewportSize({ width: 600, height: 800 });
  await wait(page, 900);
  const gaps = await page.$$eval("#work > ul > li", (els) => els.map((el) => Math.round(el.getBoundingClientRect().top)).map((top, i, all) => (i ? top - all[i - 1] : 0)).slice(1));
  const heights = await page.$$eval("#work > ul > li", (els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
  check("10 cards do not overlap after narrowing", gaps.every((gap, i) => Math.abs(gap - heights[i] - 22) < 3), `${gaps} vs ${heights}`);
  await context.close();
}
{
  const { context, page } = await open("/", { width: 360, height: 740 });
  await page.evaluate(() => document.querySelector("#questions details").scrollIntoView({ block: "center" }));
  await wait(page, 700);
  await page.click("#questions details[open] summary");
  await wait(page, 500);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await wait(page, 2600);
  const cat = await page.$eval("[data-land]", (el) => getComputedStyle(el).opacity);
  check("11 the footer cat lands after the page got shorter", cat === "1", `opacity ${cat}`);
  await context.close();
}
{
  const { context, page } = await open();
  await page.emulateMedia({ media: "print" });
  const blank = await page.$$eval("[data-rise], [data-pop], [data-sticker]", (els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
  check("13 print shows everything", blank === 0, `${blank} hidden`);
  await context.close();
}
await browser.close();
console.log(`${results.filter(Boolean).length}/${results.length} passed`);
process.exit(results.every(Boolean) ? 0 : 1);
