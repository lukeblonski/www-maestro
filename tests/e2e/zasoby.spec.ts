import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { ADRES_STRONY, otworzStrone, poFontach, sciezka } from "./pomoc";

const TYPY_ZASOBOW = ["font", "stylesheet", "script", "image"] as const;
// Gdzie budowa kładzie każdy typ zasobu: style i skrypty pod /_next/, a fonty i obraz hero,
// do których prowadzi url() w app/globals.css, pod /_next/static/media/.
const SCIEZKI_ZASOBOW: Record<(typeof TYPY_ZASOBOW)[number], RegExp> = {
  font: /^\/_next\/static\/media\/[^/]+\.woff2$/,
  stylesheet: /^\/_next\/static\/[^?]+\.css$/,
  script: /^\/_next\/static\/[^?]+\.js$/,
  image: /^\/_next\/static\/media\/hero-lines\.[^/]+\.webp$/,
};
const KORZEN = resolve(__dirname, "..", "..");
const SETUP_MD = resolve(KORZEN, "public", "setup.md");
// Pliki projektu, które opisują albo wykonują budowę i testy strony (I6): żaden nie używa już
// /www-maestro jako prefiksu budowy. Ścieżki sekretów z „## Dostępy” (.secrets/www-maestro/) to nie prefiks.
const PLIKI_PROJEKTU = [
  "package.json",
  "playwright.config.ts",
  "scripts/strona-na-zywo.mjs",
  "README.md",
  "VERIFICATION.md",
  "CLAUDE.md",
];
const PREFIKS_BUDOWY: { opis: string; wzor: RegExp }[] = [
  { opis: "NEXT_PUBLIC_BASE_PATH z /www-maestro", wzor: /NEXT_PUBLIC_BASE_PATH[^\n]{0,40}?\/www-maestro/ },
  {
    opis: "stała prefiksu „/www-maestro”",
    wzor: /\b(?:PREFIKS|PREFIX|BASE_PATH|basePath)\s*[=:]\s*["'`]\/www-maestro/,
  },
  { opis: "adres strony z /www-maestro/", wzor: /(?<!\.secrets)\/www-maestro\// },
  {
    opis: "adres strony z /www-maestro",
    wzor: /(?:\$NA_ZYWO_ADRES|\$\{[^}]*\}|127\.0\.0\.1(?::\d+)?|localhost(?::\d+)?|github\.io)\/www-maestro/,
  },
];

test("krok 14 — strona, zasoby i /setup.md pod adresem głównym", async ({ page }) => {
  const { odpowiedz, zapis } = await otworzStrone(page);
  expect(odpowiedz?.status(), `status ${ADRES_STRONY}`).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await poFontach(page);

  for (const typ of TYPY_ZASOBOW) {
    await expect
      .poll(() => zapis.odpowiedzi.filter((o) => o.request().resourceType() === typ).length, {
        message: `co najmniej jedna odpowiedź typu ${typ}`,
      })
      .toBeGreaterThan(0);
  }

  const zasoby = zapis.odpowiedzi.filter((o) =>
    (TYPY_ZASOBOW as readonly string[]).includes(o.request().resourceType()),
  );
  for (const zasob of zasoby) {
    const typ = zasob.request().resourceType() as (typeof TYPY_ZASOBOW)[number];
    const opis = `${typ} ${zasob.url()}`;
    expect(zasob.status(), opis).toBeLessThan(400);
    expect(sciezka(zasob.url()), opis).toMatch(SCIEZKI_ZASOBOW[typ]);
  }
  expect(
    zapis.nieudane.map((z) => `${z.url()} ${z.failure()?.errorText ?? ""}`),
    "żądania zakończone błędem",
  ).toEqual([]);

  const ikona = await page.locator('link[rel~="icon"]').first().getAttribute("href");
  expect(ikona, "href ikony").toBe("/icon.svg");
  const odpowiedzIkony = await page.request.get(ikona ?? "");
  expect(odpowiedzIkony.status(), `status ${ikona}`).toBe(200);

  const html = await odpowiedz?.text();
  expect(html, "HTML strony").toBeTruthy();
  expect(html, "HTML strony bez prefiksu /www-maestro").not.toContain("/www-maestro");

  const setup = await page.request.get("/setup.md");
  expect(setup.status(), "status /setup.md").toBe(200);
  expect((await setup.body()).equals(readFileSync(SETUP_MD)), "/setup.md równy public/setup.md").toBe(true);

  const prefiksy: string[] = [];
  for (const plik of PLIKI_PROJEKTU) {
    readFileSync(resolve(KORZEN, plik), "utf8")
      .split("\n")
      .forEach((linia, i) => {
        for (const { opis, wzor } of PREFIKS_BUDOWY) {
          if (wzor.test(linia)) prefiksy.push(`${plik}:${i + 1}: ${opis}`);
        }
      });
  }
  expect(prefiksy, "pliki projektu z /www-maestro jako prefiksem budowy").toEqual([]);
});
