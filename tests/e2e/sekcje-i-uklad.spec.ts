import { expect, test } from "@playwright/test";
import { content as c } from "../../lib/content";
import { dokladnie, otworzStrone, poFontach, poHydracji } from "./pomoc";

// Kolejność z „Oczekiwanego efektu” zmiany przebudowa-strony, wpisana tu, a nie odczytana ze strony:
// hero, blok pięciu sekcji, porównanie, FAQ i koniec strony z zapisem.
const KOLEJNOSC_KOTWIC = [
  "top",
  "how-it-works",
  "observer",
  "control",
  "deploy",
  "after-launch",
  "ownership",
  "why",
  "faq",
  "waitlist",
  "first-release",
];

// Teksty starej strony, których nowa strona nie ma (P1 zmian przebudowa-strony i poprawki-tresci-strony).
const USUNIETE_TEKSTY = [
  "30 November 2026",
  "Our 2027 vision",
  "Autonomously.",
  "manual test",
  "You bring the problem",
  "Your server. Always on.",
  "Flat learning curve",
  "Through prompts and a preview",
  "In plain language, with a recommendation",
  "on some plans, which you turn on and oversee",
  "the will to build your next moonshot",
  "Join the first release",
  "Join the waiting list",
];

// Teksty z „Oczekiwanego efektu” zmiany instalacja-przez-agenta, wpisane dosłownie:
// lead rozdziału #observer, nazwa rozdziału #deploy w spisie i w nagłówku, koniec strony.
const LEAD_OBSERVER =
  "Maestro takes everything AI does better off your plate, so you can focus on what only humans do best.";
const ROZDZIAL_DEPLOY = "From build to deploy";
const KONIEC_TYTUL = "Start building with maestro";
const KONIEC_AKAPIT = "Ask Claude to install maestro and get it up and running in minutes.";

// Nowe i zmienione punkty pięciu sekcji z „Oczekiwanego efektu” zmian poprawki-tresci-strony
// i instalacja-przez-agenta (nazwa „maestro” z małej poza początkiem zdania), wpisane tu dosłownie,
// a nie odczytane z lib/content.ts: sekcja, tytuł punktu i fragment jego tekstu.
const PUNKTY_SEKCJI: { sekcja: string; tytul: string; tekst: string }[] = [
  {
    sekcja: "observer",
    tytul: "It remembers.",
    tekst: "Its entire memory is stored on your server, so nothing gets lost between sessions.",
  },
  {
    sekcja: "control",
    tytul: "Every question comes with a recommendation.",
    tekst: "tells you which answer it recommends and why, so you can make informed decisions.",
  },
  {
    sekcja: "control",
    tytul: "Questions come to your phone.",
    tekst: "When maestro needs your decision, you get a notification in the Claude app, on your computer or phone.",
  },
  {
    sekcja: "control",
    tytul: "Guardrails built in.",
    tekst:
      "Maestro works inside built-in safeguards. It keeps away from your passwords and keys, never changes files you protect, and never bends a test just to make a change pass.",
  },
  {
    sekcja: "deploy",
    tytul: "What works keeps working.",
    tekst:
      "Before any change reaches your users, maestro checks that the main things your product already does still work, the way your users use them.",
  },
  {
    sekcja: "after-launch",
    tytul: "It looks after your product.",
    tekst:
      "Maestro keeps watching your product and, when something goes wrong, proactively fixes it, and lets you know every time it does.",
  },
  {
    sekcja: "after-launch",
    tytul: "It helps your product grow.",
    tekst:
      "Maestro helps you shape a product strategy, gathers feedback from your users and your tools, and implements changes, improvements and new features, while asking as little of your time as possible.",
  },
  {
    sekcja: "ownership",
    tytul: "You never touch the code.",
    tekst:
      "You don’t need to know what a PR, a merge, a ticket, an API, a skill or an md file is. All you need is the will to create!",
  },
  {
    sekcja: "ownership",
    tytul: "Maestro is always on.",
    tekst:
      "Maestro runs 24/7 on a separate server, so it has no access to the data on your computer. Your product is built there too. The code, the documentation and maestro’s knowledge stay with you and are always yours.",
  },
  {
    sekcja: "ownership",
    tytul: "No new app to learn.",
    tekst:
      "You talk to maestro in the Claude app on your computer or phone. Not another clunky drag-and-drop tool or cluttered interface.",
  },
  {
    sekcja: "ownership",
    tytul: "Your own subscription.",
    tekst:
      "Maestro runs the official Claude Code on your own server, signed in with your own Claude plan. No extra AI fees: maestro only uses what your Claude subscription already includes.",
  },
];

test("krok 1 — sekcje w kolejności z makiety i brak błędów w konsoli", async ({ page }) => {
  const { zapis } = await otworzStrone(page);
  await poHydracji(page);
  await poFontach(page);

  await expect(page, "tytuł karty").toHaveTitle(c.meta.title);

  const bledy = await page.evaluate((kotwice) => {
    const problemy: string[] = [];
    let poprzedni: Element | null = null;
    for (const id of kotwice) {
      const elementy = document.querySelectorAll(`[id="${id}"]`);
      if (elementy.length !== 1) {
        problemy.push(`#${id}: ${elementy.length} elementów zamiast 1`);
        continue;
      }
      if (poprzedni && !(poprzedni.compareDocumentPosition(elementy[0]) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        problemy.push(`#${id} nie następuje po poprzedniej kotwicy`);
      }
      poprzedni = elementy[0];
    }
    return problemy;
  }, KOLEJNOSC_KOTWIC);
  expect(bledy, "kotwice w kolejności z makiety").toEqual([]);

  // Nagłówki z lib/content.ts.
  await expect(page.getByRole("heading", { level: 1 }), "h1").toHaveText(dokladnie(c.hero.heading.join(" ")));
  for (const rozdzial of c.chapters) {
    await expect(page.locator(`#${rozdzial.id} h2`), `h2 w #${rozdzial.id}`).toHaveText(
      dokladnie(`${rozdzial.quiet} ${rozdzial.heading}`),
    );
  }
  await expect(page.locator("#why h2"), "h2 porównania").toHaveText(dokladnie(c.comparison.title));
  await expect(page.locator("#faq h2"), "h2 FAQ").toHaveText(dokladnie(c.faq.title.join(" ")));
  await expect(page.locator("#waitlist h2"), "h2 końca strony").toHaveText(dokladnie(KONIEC_TYTUL));
  await expect(page.locator("#waitlist p.lead"), "akapit końca strony").toHaveText(dokladnie(KONIEC_AKAPIT));

  await expect(page.locator("#observer p.lead"), "lead #observer").toHaveText(dokladnie(LEAD_OBSERVER));
  await expect(page.locator("#deploy .chapter-label"), "nazwa rozdziału #deploy w nagłówku").toHaveText(
    dokladnie(ROZDZIAL_DEPLOY),
  );
  await expect(
    page.getByRole("navigation", { name: c.ui.chapters, includeHidden: true }).locator('a[href="#deploy"]'),
    "nazwa rozdziału #deploy w spisie",
  ).toHaveText(dokladnie(ROZDZIAL_DEPLOY));

  // #waitlist to jedyna stopka, po <main>, ostatni element body poza skryptami Next.
  await expect(page.getByRole("contentinfo"), "jedna rola contentinfo").toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveAttribute("id", "waitlist");
  const stopka = await page.evaluate(() => {
    const stopki = Array.from(document.querySelectorAll("footer"));
    const main = document.querySelector("main");
    const poStopce = (() => {
      const elementy = Array.from(document.body.children);
      const indeks = elementy.findIndex((el) => el.id === "waitlist");
      return elementy
        .slice(indeks + 1)
        .map((el) => el.tagName.toLowerCase())
        .filter((nazwa) => nazwa !== "script" && nazwa !== "next-route-announcer");
    })();
    return {
      stopki: stopki.map((f) => f.id),
      dzieckoBody: stopki[0]?.parentElement === document.body,
      poMain: !!main && !!stopki[0] && !!(main.compareDocumentPosition(stopki[0]) & Node.DOCUMENT_POSITION_FOLLOWING),
      wMain: !!main && !!stopki[0] && main.contains(stopki[0]),
      poStopce,
    };
  });
  expect(stopka.stopki, "jedyny footer to #waitlist").toEqual(["waitlist"]);
  expect(stopka.dzieckoBody, "#waitlist jest dzieckiem body").toBe(true);
  expect(stopka.poMain && !stopka.wMain, "#waitlist stoi po <main>").toBe(true);
  expect(stopka.poStopce, "elementy body po #waitlist (poza script i next-route-announcer)").toEqual([]);

  // Nowe i zmienione punkty w swoich sekcjach, z tekstem w akapicie pod tytułem (P1).
  for (const { sekcja, tytul, tekst } of PUNKTY_SEKCJI) {
    const punkt = page.locator(`#${sekcja} li`).filter({ has: page.locator("h3", { hasText: dokladnie(tytul) }) });
    await expect(punkt, `#${sekcja}: jeden punkt „${tytul}”`).toHaveCount(1);
    await expect(punkt.locator("p").first(), `#${sekcja}: tekst punktu „${tytul}”`).toContainText(tekst);
  }

  const tekstStrony = await page.evaluate(() => document.body.textContent ?? "");
  const tytul = await page.title();
  for (const tekst of USUNIETE_TEKSTY) {
    expect(tekstStrony.includes(tekst), `tekst strony bez „${tekst}”`).toBe(false);
    expect(tytul.includes(tekst), `tytuł bez „${tekst}”`).toBe(false);
  }

  const komunikaty = zapis.konsola
    .filter((k) => k.type() === "error" || k.type() === "warning")
    .map((k) => `${k.type()}: ${k.text()}`);
  expect(komunikaty, "błędy i ostrzeżenia konsoli").toEqual([]);
  expect(
    zapis.bledyStrony.map((b) => b.message),
    "błędy strony (pageerror)",
  ).toEqual([]);
});

test("krok 2 — linki # prowadzą do istniejących sekcji", async ({ page }) => {
  await otworzStrone(page);

  const bezCelu = await page.evaluate(() => {
    const linki = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    return {
      liczba: linki.length,
      bezCelu: linki
        .map((a) => a.getAttribute("href") ?? "")
        .filter((href) => !document.getElementById(decodeURIComponent(href.slice(1)))),
    };
  });
  expect(bezCelu.liczba, "liczba linków #").toBeGreaterThan(0);
  expect(bezCelu.bezCelu, "linki # bez celu").toEqual([]);

  // Bez linków „Join the first release”; kotwice końca strony zostają.
  await expect(
    page.getByRole("link", { name: "Join the first release", includeHidden: true }),
    "linki „Join the first release”",
  ).toHaveCount(0);
  await expect(page.locator("#top").getByRole("link", { name: dokladnie(c.hero.secondary) })).toHaveAttribute(
    "href",
    "#why",
  );
  await expect(page.locator("#how-it-works"), "#how-it-works istnieje").toHaveCount(1);
  await expect(page.locator("#waitlist"), "#waitlist istnieje").toHaveCount(1);
  await expect(page.locator("#first-release"), "#first-release istnieje").toHaveCount(1);

  await otworzStrone(page);
  const sekcja = page.locator("#why");
  await expect(sekcja, "#why przed kliknięciem poza widokiem").not.toBeInViewport();
  await page.locator("#top").getByRole("link", { name: dokladnie(c.hero.secondary) }).click();
  await expect(sekcja, `#why w widoku po kliknięciu „${c.hero.secondary}”`).toBeInViewport();
});

test("krok 3 — brak poziomego przewijania, porównanie w dwóch kolumnach albo blokach", async ({ page }, testInfo) => {
  await otworzStrone(page);
  await poFontach(page);

  const dokument = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dokument.scrollWidth, `scrollWidth dokumentu przy clientWidth ${dokument.clientWidth}`).toBeLessThanOrEqual(
    dokument.clientWidth,
  );

  const tabela = page.getByRole("table", { name: c.comparison.ariaLabel });
  await expect(tabela).toBeVisible();
  const szerokosci = await tabela.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
  expect(szerokosci.scrollWidth, `treść porównania szersza niż obszar ${szerokosci.clientWidth}`).toBeLessThanOrEqual(
    szerokosci.clientWidth,
  );

  // Wiersz nagłówka jest ukryty poniżej 640 px, więc liczony z ukrytymi.
  const wiersze = tabela.getByRole("row", { includeHidden: true });
  await expect(wiersze, "wiersz nagłówka i 6 wierszy").toHaveCount(7);
  const komorki = await tabela.evaluate((el) =>
    Array.from(el.querySelectorAll('[role="row"]'))
      .slice(1)
      .map((wiersz) => ({
        naglowki: wiersz.querySelectorAll('[role="rowheader"]').length,
        komorki: Array.from(wiersz.querySelectorAll('[role="cell"]')).map((k) => {
          const r = k.getBoundingClientRect();
          return { gora: r.top, dol: r.bottom };
        }),
      })),
  );
  expect(komorki.length, "6 wierszy danych").toBe(6);

  if (testInfo.project.name === "komputer-1280") {
    const kolumny = tabela.getByRole("columnheader");
    await expect(kolumny).toHaveCount(3);
    await expect(kolumny.filter({ hasText: /\S/ }), "dwa niepuste nagłówki kolumn").toHaveText([
      c.comparison.columns.builders,
      c.comparison.columns.maestro,
    ]);
    await expect(kolumny.filter({ hasText: /\S/ }).first()).toBeVisible();
    komorki.forEach((w, i) => {
      expect(w.naglowki, `wiersz ${i + 1}: rowheader`).toBe(1);
      expect(w.komorki.length, `wiersz ${i + 1}: dwie komórki`).toBe(2);
      expect(Math.abs(w.komorki[0].gora - w.komorki[1].gora), `wiersz ${i + 1}: komórki obok siebie`).toBeLessThan(1);
    });
  } else {
    komorki.forEach((w, i) => {
      expect(w.naglowki, `wiersz ${i + 1}: rowheader`).toBe(1);
      expect(w.komorki.length, `wiersz ${i + 1}: dwie komórki`).toBe(2);
      expect(w.komorki[1].gora, `wiersz ${i + 1}: komórki jedna pod drugą`).toBeGreaterThanOrEqual(w.komorki[0].dol);
    });
    const etykiety = tabela.locator('[role="cell"] .who');
    await expect(etykiety).toHaveCount(12);
    for (let i = 0; i < 12; i++) await expect(etykiety.nth(i), `etykieta .who ${i + 1} widoczna`).toBeVisible();
  }
});

test("krok 4 — nagłówek z logo i przyciskiem Install maestro, bez innej nawigacji", async ({ page }, testInfo) => {
  await otworzStrone(page);
  await poHydracji(page);

  const naglowek = page.getByRole("banner");
  await expect(naglowek).toHaveCount(1);

  // Przy zamkniętym panelu widać tylko logo i przycisk „Install maestro”.
  const linki = naglowek.getByRole("link");
  const przyciski = naglowek.getByRole("button");
  await expect(linki, "jeden link w nagłówku").toHaveCount(1);
  await expect(przyciski, "jeden przycisk w nagłówku").toHaveCount(1);

  const logo = naglowek.getByRole("link", { name: dokladnie(c.ui.brandHome) });
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("href", "#top");
  const instaluj = naglowek.getByRole("button", { name: dokladnie("Install maestro") });
  await expect(instaluj).toBeVisible();
  await expect(instaluj).toHaveAttribute("aria-expanded", "false");
  await expect(instaluj).toHaveAttribute("aria-controls", /\S/);

  // Po rozwinięciu dochodzą obie opcje.
  await instaluj.click();
  await expect(instaluj).toHaveAttribute("aria-expanded", "true");
  await expect(przyciski, "przyciski w nagłówku po rozwinięciu").toHaveCount(2);
  await expect(naglowek.getByRole("button", { name: dokladnie("Copy setup prompt") })).toBeVisible();
  await expect(linki, "linki w nagłówku po rozwinięciu").toHaveCount(2);
  await expect(naglowek.getByRole("link", { name: dokladnie("Start in Claude.ai") })).toBeVisible();

  // Na telefonie (360 i 390 px) rozwinięte menu z nagłówka mieści się w oknie, bez przewijania w bok.
  if (testInfo.project.name === "telefon-360") {
    const menu = page.locator(`[id="${(await instaluj.getAttribute("aria-controls")) ?? ""}"]`);
    const wysokosc = page.viewportSize()?.height ?? 740;
    for (const szerokosc of [360, 390]) {
      await page.setViewportSize({ width: szerokosc, height: wysokosc });
      await expect(menu, `${szerokosc} px: menu widoczne`).toBeVisible();
      const ramka = await menu.boundingBox();
      expect(ramka, `${szerokosc} px: ramka menu`).not.toBeNull();
      expect(ramka!.x, `${szerokosc} px: lewa krawędź menu w oknie`).toBeGreaterThanOrEqual(0);
      expect(ramka!.x + ramka!.width, `${szerokosc} px: prawa krawędź menu w oknie`).toBeLessThanOrEqual(szerokosc);
      const dokument = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dokument.scrollWidth, `${szerokosc} px: scrollWidth przy rozwiniętym menu`).toBeLessThanOrEqual(
        dokument.clientWidth,
      );
    }
  }

  for (const rola of ["navigation", "menu", "menubar"] as const) {
    await expect(naglowek.getByRole(rola, { includeHidden: true }), `rola ${rola} w nagłówku`).toHaveCount(0);
  }
  for (const rola of ["menu", "menubar"] as const) {
    await expect(page.getByRole(rola, { includeHidden: true }), `rola ${rola} na stronie`).toHaveCount(0);
  }

  const nawigacje = page.getByRole("navigation", { includeHidden: true });
  await expect(nawigacje, "jedna rola navigation na stronie").toHaveCount(1);
  await expect(nawigacje).toHaveAttribute("aria-label", c.ui.chapters);
  expect(await nawigacje.evaluate((el) => !!el.closest("header")), "spis poza nagłówkiem").toBe(false);
});
