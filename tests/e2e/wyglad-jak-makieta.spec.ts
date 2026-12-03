import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { dokladnie, poFontach, poHydracji } from "./pomoc";

// Kroki 4 i 10: przycisk „Install maestro” i jego menu wyglądają jak w makiecie v3
// (tests/e2e/makieta-v3/, kopia makiety zaakceptowanej przez Luke'a 2026-12-02). Test otwiera stronę i makietę w tym
// samym kontekście przeglądarki, przy tej samej szerokości okna, robi zrzut samego przycisku
// i samego menu w stanach zamknięty, rozwinięty i po kopiowaniu i porównuje je piksel po
// pikselu. Makietę podaje `page.route` z dysku pod adresem strony, bez sieci.

// Makieta leży przy testach, bo folder zmiany po archiwum przechodzi do context/archive/.
// Zrzuty z każdego uruchomienia idą do katalogu wyników Playwright (poza gitem); zrzuty z budowy
// zmiany są w context/archive/2026-12-03-przycisk-instalacji-makieta/zrzuty/.
const MAKIETA = resolve(__dirname, "makieta-v3");
const ZRZUTY = resolve(__dirname, "..", "..", "node_modules", ".cache", "playwright-wyniki", "zrzuty-wyglad");
const PREFIKS_MAKIETY = "/__makieta__/";

// Próg (plan zmiany, „Decyzje planu”): piksel jest różny, gdy któryś kanał RGBA różni się
// o więcej niż TOLERANCJA_KANALU; zrzut nie przechodzi przy ponad UDZIAL_ROZNYCH różnych
// pikseli albo różnicy szerokości lub wysokości ponad 1 px; menu także przy przesunięciu
// względem przycisku ponad 1 px.
const TOLERANCJA_KANALU = 24;
const UDZIAL_ROZNYCH = 0.0005;
const TOLERANCJA_PX = 1;

const SZEROKOSCI: Record<string, number[]> = {
  "komputer-1280": [1280, 1440],
  "telefon-360": [360, 390],
};

type Miejsce = "naglowek" | "hero" | "dol";
type Zrodlo = "strona" | "makieta";
type Stan = "zamkniety" | "rozwiniety" | "po-kopiowaniu";
type Element = "przycisk" | "menu";

// Obszar z jednym przyciskiem „Install maestro” na stronie i w makiecie.
const OBSZARY: Record<Miejsce, Record<Zrodlo, string>> = {
  naglowek: { strona: "header", makieta: ".inst-top" },
  hero: { strona: "#top", makieta: ".inst-hero" },
  dol: { strona: "#waitlist", makieta: ".inst-close" },
};

type Zrzut = { png: Buffer; szerokosc: number; wysokosc: number };
type Stany = Map<string, Zrzut>;
type Polozenia = Map<string, { dx: number; dy: number }>;

const klucz = (miejsce: Miejsce, stan: Stan, element: Element) => `${miejsce}-${stan}-${element}`;

async function otworz(page: Page, zrodlo: Zrodlo): Promise<void> {
  await page.goto(zrodlo === "strona" ? "/" : `${PREFIKS_MAKIETY}index.html`);
  await poFontach(page);
  if (zrodlo === "strona") await poHydracji(page);
}

async function zrzut(element: Locator): Promise<Zrzut> {
  const ramka = await element.boundingBox();
  expect(ramka, "ramka elementu do zrzutu").not.toBeNull();
  const png = await element.screenshot({ animations: "disabled", caret: "hide" });
  return { png, szerokosc: ramka!.width, wysokosc: ramka!.height };
}

/** Odsuwa kursor od przycisku i menu, żeby zrzut nie łapał stanu :hover. */
async function odsunKursor(page: Page): Promise<void> {
  await page.mouse.move(0, 0);
}

/** Zrzuty przycisku i menu w trzech stanach w podanych miejscach jednego źródła. */
async function zrzutyZrodla(
  page: Page,
  zrodlo: Zrodlo,
  miejsca: Miejsce[],
): Promise<{ zrzuty: Stany; polozenia: Polozenia }> {
  const zrzuty: Stany = new Map();
  const polozenia: Polozenia = new Map();
  await otworz(page, zrodlo);
  for (const miejsce of miejsca) {
    const przycisk = page.locator(OBSZARY[miejsce][zrodlo]).getByRole("button", { name: dokladnie("Install maestro") });
    await expect(przycisk, `${zrodlo} ${miejsce}: jeden przycisk „Install maestro”`).toHaveCount(1);
    const menu = przycisk.locator("xpath=following-sibling::*[1]");
    await przycisk.scrollIntoViewIfNeeded();
    await odsunKursor(page);
    await expect(menu, `${zrodlo} ${miejsce}: menu ukryte na starcie`).toBeHidden();
    zrzuty.set(klucz(miejsce, "zamkniety", "przycisk"), await zrzut(przycisk));

    for (const stan of ["rozwiniety", "po-kopiowaniu"] as const) {
      if (stan === "rozwiniety") {
        await przycisk.click();
        await expect(przycisk, `${zrodlo} ${miejsce}: rozwinięty`).toHaveAttribute("aria-expanded", "true");
        await odsunKursor(page);
      } else {
        // Kursor zostaje na wierszu, jak w zrzucie makiety zrzut-1440-po-kopiowaniu.png
        // (jasne tło wiersza „Prompt copied”).
        await menu.locator("button").first().click();
        await expect(menu, `${zrodlo} ${miejsce}: „Prompt copied”`).toContainText("Prompt copied");
      }
      await expect(menu, `${zrodlo} ${miejsce}: menu widoczne (${stan})`).toBeVisible();
      zrzuty.set(klucz(miejsce, stan, "przycisk"), await zrzut(przycisk));
      zrzuty.set(klucz(miejsce, stan, "menu"), await zrzut(menu));
      const [p, m] = [await przycisk.boundingBox(), await menu.boundingBox()];
      expect(p && m, `${zrodlo} ${miejsce}: ramki przycisku i menu`).toBeTruthy();
      polozenia.set(klucz(miejsce, stan, "menu"), { dx: m!.x - p!.x, dy: m!.y - p!.y });
    }
    await page.keyboard.press("Escape");
    await expect(przycisk, `${zrodlo} ${miejsce}: zamknięty po Escape`).toHaveAttribute("aria-expanded", "false");
  }
  return { zrzuty, polozenia };
}

/** Liczba różnych pikseli dwóch PNG, liczona w canvasie przeglądarki na wspólnym obszarze. */
async function roznePiksele(porownywarka: Page, a: Buffer, b: Buffer, tolerancja: number): Promise<number> {
  return porownywarka.evaluate(
    async ({ a, b, tolerancja }) => {
      const piksele = async (base64: string) => {
        const dane = Uint8Array.from(atob(base64), (z) => z.charCodeAt(0));
        const obraz = await createImageBitmap(new Blob([dane], { type: "image/png" }));
        const plotno = new OffscreenCanvas(obraz.width, obraz.height);
        const ctx = plotno.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(obraz, 0, 0);
        return { w: obraz.width, h: obraz.height, d: ctx.getImageData(0, 0, obraz.width, obraz.height).data };
      };
      const [x, y] = [await piksele(a), await piksele(b)];
      const w = Math.min(x.w, y.w);
      const h = Math.min(x.h, y.h);
      let rozne = Math.max(x.w, y.w) * Math.max(x.h, y.h) - w * h;
      for (let r = 0; r < h; r++) {
        for (let k = 0; k < w; k++) {
          const i = (r * x.w + k) * 4;
          const j = (r * y.w + k) * 4;
          for (let c = 0; c < 4; c++) {
            if (Math.abs(x.d[i + c] - y.d[j + c]) > tolerancja) {
              rozne += 1;
              break;
            }
          }
        }
      }
      return rozne;
    },
    { a: a.toString("base64"), b: b.toString("base64"), tolerancja },
  );
}

for (const [krok, miejsca] of [
  ["krok 4", ["naglowek"]],
  ["krok 10", ["hero", "dol"]],
] as const) {
  test(`${krok} — wygląd jak makieta`, async ({ page, context }, testInfo) => {
    test.setTimeout(180_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route(`**${PREFIKS_MAKIETY}**`, (trasa) => {
      const sciezka = decodeURIComponent(new URL(trasa.request().url()).pathname.slice(PREFIKS_MAKIETY.length));
      return trasa.fulfill({ path: resolve(MAKIETA, sciezka) });
    });
    const porownywarka = await context.newPage();
    mkdirSync(ZRZUTY, { recursive: true });

    const szerokosci = SZEROKOSCI[testInfo.project.name];
    expect(szerokosci, `szerokości dla projektu ${testInfo.project.name}`).toBeDefined();
    const wysokosc = page.viewportSize()?.height ?? 800;
    let przypadki = 0;

    for (const szerokosc of szerokosci) {
      await page.setViewportSize({ width: szerokosc, height: wysokosc });
      const strona = await zrzutyZrodla(page, "strona", [...miejsca]);
      const makieta = await zrzutyZrodla(page, "makieta", [...miejsca]);

      for (const [nazwa, wzor] of makieta.zrzuty) {
        const sprawdzany = strona.zrzuty.get(nazwa);
        expect(sprawdzany, `${nazwa}: zrzut strony`).toBeDefined();
        const [miejsce, ...reszta] = nazwa.split("-");
        const element = reszta.pop();
        const plik = (zrodlo: Zrodlo) => resolve(ZRZUTY, `${miejsce}-${reszta.join("-")}-${szerokosc}-${element}-${zrodlo}.png`);
        writeFileSync(plik("strona"), sprawdzany!.png);
        writeFileSync(plik("makieta"), wzor.png);

        const problemy: string[] = [];
        const [ds, dw] = [sprawdzany!.szerokosc - wzor.szerokosc, sprawdzany!.wysokosc - wzor.wysokosc];
        if (Math.abs(ds) > TOLERANCJA_PX || Math.abs(dw) > TOLERANCJA_PX) {
          problemy.push(
            `rozmiar ${sprawdzany!.szerokosc.toFixed(1)}×${sprawdzany!.wysokosc.toFixed(1)} px zamiast ${wzor.szerokosc.toFixed(1)}×${wzor.wysokosc.toFixed(1)} px`,
          );
        }
        const rozne = await roznePiksele(porownywarka, sprawdzany!.png, wzor.png, TOLERANCJA_KANALU);
        const obraz = await porownywarka.evaluate(
          async (base64) => {
            const dane = Uint8Array.from(atob(base64), (z) => z.charCodeAt(0));
            const o = await createImageBitmap(new Blob([dane], { type: "image/png" }));
            return o.width * o.height;
          },
          wzor.png.toString("base64"),
        );
        const limit = Math.floor(obraz * UDZIAL_ROZNYCH);
        if (rozne > limit) problemy.push(`${rozne} różnych pikseli z ${obraz} (próg ${limit})`);
        const [polozenieStrony, polozenieMakiety] = [strona.polozenia.get(nazwa), makieta.polozenia.get(nazwa)];
        if (polozenieMakiety) {
          const [px, py] = [polozenieStrony!.dx - polozenieMakiety.dx, polozenieStrony!.dy - polozenieMakiety.dy];
          if (Math.abs(px) > TOLERANCJA_PX || Math.abs(py) > TOLERANCJA_PX) {
            problemy.push(`menu przesunięte względem przycisku o ${px.toFixed(1)}, ${py.toFixed(1)} px`);
          }
        }
        przypadki += 1;
        expect.soft(problemy.join("; ") || "zgodny", `${miejsce} · ${reszta.join("-")} · ${szerokosc} px · ${element}`).toBe(
          "zgodny",
        );
      }
    }
    expect(przypadki, "porównane przypadki").toBe(szerokosci.length * miejsca.length * 5);
  });
}
