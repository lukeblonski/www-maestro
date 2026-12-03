import { expect, test } from "@playwright/test";
import { content as c } from "../../lib/content";
import { dokladnie, otworzStrone, poHydracji } from "./pomoc";

// Wzór: stan początkowy → kliknięcie albo przewinięcie → stan widoczny dla odwiedzającego → granica.
// Elementy po rolach, nazwach dostępnych i kotwicach; teksty z lib/content.ts.

// Nazwy cudzych produktów, których porównanie nie wymienia (P7).
const CUDZE_PRODUKTY = /\b(Lovable|Bolt|Replit|Cursor|Warp|HumanLayer|Devin)\b/;

// Wiersze porównania z „Oczekiwanego efektu” zmian poprawki-tresci-strony i instalacja-przez-agenta,
// wpisane dosłownie (P1).
const WIERSZE_POROWNANIA = [
  {
    etykieta: "Made for",
    kreatory: "Anyone who wants to build an app by chatting with AI",
    maestro: "Anyone who has an idea for a product but doesn’t want to deal with the build details",
  },
  {
    etykieta: "What you need to know",
    kreatory: "How to prompt, maintain and grow your app",
    maestro: "The thing you want to build. Maestro helps you with the rest",
  },
  {
    etykieta: "Who steers the build",
    kreatory: "You, prompt by prompt",
    maestro: "Maestro. You decide what your product does",
  },
  {
    etykieta: "How it talks to you",
    kreatory: "Prompt, answer, prompt",
    maestro:
      "Like a partner who remembers everything you agreed, discussed and decided, in plain language without technical jargon",
  },
  {
    etykieta: "Where your product lives",
    kreatory: "Often on the builder’s platform",
    maestro: "On your own server. The code, documentation and knowledge are yours",
  },
  {
    etykieta: "After launch",
    kreatory: "Optional monitoring and AI fixes on some plans, which you need to oversee on your own",
    maestro: "Fixes issues and helps your product grow. You approve its decisions and add your input when you want",
  },
];

// Pytania FAQ w kolejności z „Oczekiwanego efektu” zmiany poprawki-tresci-strony (P2),
// z nazwą „maestro” z małej (zmiana instalacja-przez-agenta).
const PYTANIA_FAQ = [
  "Do I need to know how to code?",
  "What do I need to start?",
  "What will it cost?",
  "When can I start?",
  "Does maestro do anything without asking me?",
  "Where are my data, code and project history?",
  "Can maestro work on a product I already have?",
  "What’s under the hood?",
  "What happens if I stop using maestro?",
  "Will it tell me whether my idea is worth building?",
  "Does the first release maintain my application automatically?",
];
const LICZBA_PYTAN_FAQ = 11;
// Odpowiedzi wpisane dosłownie; trzy pierwsze z „Oczekiwanego efektu” zmiany instalacja-przez-agenta.
const NOWE_ODPOWIEDZI: Record<string, string> = {
  "Do I need to know how to code?":
    "No. Claude installs maestro for you and walks you through the few steps only you can do: paying for the server and signing in to your accounts.",
  "What do I need to start?":
    "A paid Claude plan and the Claude Desktop app. Claude gives you a link to pay for the server on Hostinger, then sets it up for you.",
  "When can I start?": "Now. Click Install maestro.",
  "Can maestro work on a product I already have?":
    "Yes. Maestro can take over an existing project: it learns how your product works, protects what already works with checks, and then keeps building with you.",
  "What’s under the hood?":
    "Maestro is the official Claude Code running on your own server. Behind it, a set of steps turns what you agree on into a written plan, builds it with AI agents, reviews and tests every change, and deploys it. Maestro is the one you talk to: it keeps your project’s memory, asks you only what needs your decision, and explains everything in plain language.",
};
// Odpowiedź o koszcie z dopiskiem o cenie serwera (instalacja-przez-agenta) i pogrubionym zdaniem na końcu.
const ODPOWIEDZ_O_KOSZCIE =
  "You pay for your own server and Claude subscription directly with their providers. Your application may need additional paid services, which require your approval and an agreed limit. Your Claude plan’s usage limits apply. Before you pay for the server, Claude shows you its price now and after the first billing period. We don’t charge you anything for maestro.";
const ZDANIE_O_KOSZCIE = "We don’t charge you anything for maestro.";

// Prompt i adres linku „Start in Claude.ai” z kroku 10 w change.md, wpisane dosłownie.
const PROMPT_INSTALACJI =
  "Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.";
// Obrót strzałki o 180° w zapisie getComputedStyle (z błędem zaokrąglenia sinusa).
const OBROT_180 = /^matrix\(-1, [-0-9.e]+, [-0-9.e]+, -1, 0, 0\)$/;
const ADRES_CLAUDE =
  "https://claude.ai/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.";

test.beforeEach(async ({ page }) => {
  await otworzStrone(page);
  // Przed podłączeniem Reacta spis nie wyróżnia sekcji, a przycisk „Install maestro” nie rozwija opcji.
  await poHydracji(page);
});

test("krok 6 — spis wyróżnia bieżącą sekcję i przenosi do niej", async ({ page }, testInfo) => {
  const spis = page.getByRole("navigation", { name: c.ui.chapters });
  if (testInfo.project.name === "telefon-360") {
    await expect(spis, "na telefonie spisu nie widać").toBeHidden();
    return;
  }

  const pozycje = spis.getByRole("link");
  await expect(spis).toBeVisible();
  await expect(pozycje, "pięć pozycji spisu w kolejności").toHaveText(c.chapters.map((r) => r.indexLabel));
  const biezace = spis.locator('[aria-current="true"]');

  const sprawdzBiezaca = async (indeks: number, opis: string) => {
    await expect(pozycje.nth(indeks), `${opis}: wyróżniona „${c.chapters[indeks].indexLabel}”`).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(biezace, `${opis}: dokładnie jedna wyróżniona pozycja`).toHaveCount(1);
  };
  await sprawdzBiezaca(0, "na starcie");

  // Przewinięcie do każdej sekcji w przód i z powrotem do pierwszej.
  const kolejnosc = [...c.chapters.keys(), 0];
  for (const indeks of kolejnosc) {
    const id = c.chapters[indeks].id;
    await page.locator(`#${id}`).evaluate((sekcja) => sekcja.scrollIntoView({ behavior: "instant", block: "start" }));
    await sprawdzBiezaca(indeks, `po przewinięciu do #${id}`);
  }

  // Kliknięcie pozycji „You decide” przenosi #control w górne 35% okna.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await sprawdzBiezaca(0, "po powrocie na górę strony");
  const indeksControl = c.chapters.findIndex((r) => r.id === "control");
  expect(c.chapters[indeksControl]?.indexLabel, "pozycja #control w spisie").toBe("You decide");
  await spis.getByRole("link", { name: dokladnie("You decide") }).click();
  await expect
    .poll(
      () =>
        page.locator("#control").evaluate((sekcja) => {
          const gora = sekcja.getBoundingClientRect().top;
          return gora >= 0 && gora <= window.innerHeight * 0.35;
        }),
      { message: "#control w górnych 35% okna po kliknięciu pozycji spisu" },
    )
    .toBe(true);
  await sprawdzBiezaca(indeksControl, "po kliknięciu „You decide”");
});

test("krok 7 — porównanie z kreatorami aplikacji z promptu bez cudzych nazw", async ({ page }) => {
  const porownanie = page.locator("#why");
  const tabela = porownanie.getByRole("table", { name: c.comparison.ariaLabel });
  await expect(tabela.getByRole("columnheader", { includeHidden: true }).filter({ hasText: /\S/ })).toHaveText([
    "Prompt-to-app builders",
    "maestro",
  ]);
  await expect(porownanie.locator("p.mono"), "etykieta porównania").toHaveText(dokladnie("Why maestro"));
  await expect(tabela.getByRole("rowheader"), "6 wierszy w kolejności").toHaveText(
    WIERSZE_POROWNANIA.map((w) => w.etykieta),
  );
  expect(c.comparison.rows.length, "6 wierszy w lib/content.ts").toBe(6);
  // Wiersz nagłówka (ukryty poniżej 640 px) i 6 wierszy danych.
  const wiersze = tabela.getByRole("row", { includeHidden: true });
  await expect(wiersze).toHaveCount(7);
  for (let i = 0; i < WIERSZE_POROWNANIA.length; i++) {
    const komorki = wiersze.nth(i + 1).getByRole("cell");
    await expect(komorki).toHaveCount(2);
    await expect(komorki.nth(0), `${WIERSZE_POROWNANIA[i].etykieta}: kreatory`).toContainText(
      WIERSZE_POROWNANIA[i].kreatory,
    );
    await expect(komorki.nth(1), `${WIERSZE_POROWNANIA[i].etykieta}: Maestro`).toContainText(
      WIERSZE_POROWNANIA[i].maestro,
    );
  }

  // Bez czarnej linii nad wierszem nagłówka, z liniami między wierszami danych (P7).
  const ramki = await tabela.evaluate((el) => ({
    gora: parseFloat(getComputedStyle(el).borderTopWidth),
    wiersze: Array.from(el.querySelectorAll('[role="row"]'))
      .slice(1)
      .map((wiersz) => parseFloat(getComputedStyle(wiersz).borderBottomWidth)),
  }));
  expect(ramki.gora, "górna ramka tabeli porównania").toBe(0);
  expect(ramki.wiersze.length).toBe(6);
  ramki.wiersze.forEach((szerokosc, i) =>
    expect(szerokosc, `wiersz ${i + 1}: dolna linia`).toBeGreaterThan(0),
  );

  for (const tekst of ["Individual tools vary", "A comparison of typical approaches"]) {
    await expect(porownanie, `#why bez „${tekst}”`).not.toContainText(tekst);
  }
  const tekstStrony = await page.evaluate(() => document.body.textContent ?? "");
  expect(tekstStrony.match(CUDZE_PRODUKTY)?.[0] ?? null, "nazwa cudzego produktu w tekście strony").toBeNull();

  // Bez podświetlenia kolumny Maestro: komórki obu kolumn mają to samo tło.
  const tla = await tabela.evaluate((el) =>
    Array.from(el.querySelectorAll('[role="row"]'))
      .slice(1)
      .map((wiersz) => Array.from(wiersz.querySelectorAll('[role="cell"]')).map((k) => getComputedStyle(k).backgroundColor)),
  );
  expect(tla.length).toBe(6);
  tla.forEach(([kreatory, maestro], i) => expect(maestro, `wiersz ${i + 1}: tło komórki Maestro`).toBe(kreatory));
});

test("krok 8 — „Coming soon” przy opiece po starcie i innych agentach", async ({ page }) => {
  await expect(page.locator("#after-launch").getByText(dokladnie("Coming soon"))).toBeVisible();
  const wlasnosc = page.locator("#ownership");
  await expect(wlasnosc.getByText(dokladnie("Codex and others coming soon"))).toBeVisible();
  // Zapowiedź innych agentów na stronie dokładnie raz, bez „Codex and OpenCode coming soon”
  // (getByText pomija skrypty, w tym dane Reacta w <script>).
  await expect(page.getByText("Codex and others coming soon"), "„Codex and others coming soon” na stronie").toHaveCount(1);
  await expect(page.getByText("Codex and OpenCode coming soon"), "strona bez „Codex and OpenCode coming soon”").toHaveCount(0);

  // „Coming soon” w wierszu porównania „After launch”.
  const wierszPoStarcie = page
    .locator("#why")
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: dokladnie("After launch") }) });
  await expect(wierszPoStarcie, "jeden wiersz porównania „After launch”").toHaveCount(1);
  await expect(wierszPoStarcie.getByText(dokladnie("Coming soon"))).toBeVisible();

  // Zapowiedź ustawiania zabezpieczeń pod punktem „Guardrails built in.” w #control.
  const zabezpieczenia = page
    .locator("#control li")
    .filter({ has: page.locator("h3", { hasText: dokladnie("Guardrails built in.") }) });
  await expect(zabezpieczenia, "jeden punkt „Guardrails built in.”").toHaveCount(1);
  await expect(zabezpieczenia.getByText(dokladnie("Setting your own guardrails coming soon"))).toBeVisible();

  const pytanie = page
    .locator("#faq details")
    .filter({ has: page.locator("summary", { hasText: "Does the first release maintain my application automatically?" }) });
  await expect(pytanie).toHaveCount(1);
  await pytanie.locator("summary").click();
  await expect(pytanie.locator("p")).toBeVisible();
  await expect(pytanie.locator("p")).toContainText("coming soon");
});

test("krok 9 — każde z 11 pytań FAQ otwiera się i zamyka", async ({ page }) => {
  const pytania = page.locator("#faq details");
  await expect(pytania).toHaveCount(LICZBA_PYTAN_FAQ);
  expect(PYTANIA_FAQ.length).toBe(LICZBA_PYTAN_FAQ);
  await expect(page.locator("#faq summary"), "pytania w kolejności z Oczekiwanego efektu").toHaveText(
    PYTANIA_FAQ.map((p) => dokladnie(p)),
  );

  // Nowe odpowiedzi dosłownie, odpowiedź o koszcie z dopiskiem, a w niej pogrubione zdanie na końcu.
  for (const [pytanie, odpowiedz] of Object.entries(NOWE_ODPOWIEDZI)) {
    const element = pytania.filter({ has: page.locator("summary", { hasText: dokladnie(pytanie) }) });
    await expect(element.locator("p"), `odpowiedź na „${pytanie}”`).toHaveText(dokladnie(odpowiedz));
  }
  const koszt = pytania.filter({ has: page.locator("summary", { hasText: dokladnie("What will it cost?") }) });
  await expect(koszt.locator("p"), "odpowiedź na „What will it cost?”").toHaveText(dokladnie(ODPOWIEDZ_O_KOSZCIE));
  await expect(koszt.locator("p strong"), "pogrubione zdanie w odpowiedzi o koszcie").toHaveText(
    dokladnie(ZDANIE_O_KOSZCIE),
  );

  for (let i = 0; i < LICZBA_PYTAN_FAQ; i++) {
    const pytanie = pytania.nth(i);
    const naglowek = pytanie.locator("summary");
    const odpowiedz = pytanie.locator("p");

    await expect(pytanie, `pytanie ${i + 1} na starcie zamknięte`).not.toHaveAttribute("open");
    await expect(odpowiedz, `odpowiedź ${i + 1} na starcie ukryta`).toBeHidden();

    await naglowek.click();
    await expect(pytanie, `pytanie ${i + 1} po pierwszym kliknięciu otwarte`).toHaveAttribute("open");
    await expect(odpowiedz, `odpowiedź ${i + 1} po pierwszym kliknięciu widoczna`).toBeVisible();

    await naglowek.click();
    await expect(pytanie, `pytanie ${i + 1} po drugim kliknięciu zamknięte`).not.toHaveAttribute("open");
    await expect(odpowiedz, `odpowiedź ${i + 1} po drugim kliknięciu ukryta`).toBeHidden();
  }
});

test("krok 10 — trzy przyciski „Install maestro” z dwiema opcjami, bez formularza e-mail", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  await expect(page.locator("form"), "formularze na stronie").toHaveCount(0);
  await expect(page.locator('input[type="email"]'), "pola e-mail na stronie").toHaveCount(0);
  await expect(page.getByRole("button", { name: dokladnie("Install maestro") }), "trzy przyciski").toHaveCount(3);

  const miejsca = [
    { opis: "nagłówek", obszar: page.getByRole("banner"), zamknij: "kliknięcie" },
    { opis: "hero", obszar: page.locator("#top"), zamknij: "Escape" },
    { opis: "sekcja na dole", obszar: page.locator("#waitlist"), zamknij: "kliknięcie" },
  ] as const;
  const panele = new Set<string>();

  for (const { opis, obszar, zamknij } of miejsca) {
    const przycisk = obszar.getByRole("button", { name: dokladnie("Install maestro") });
    await expect(przycisk, `${opis}: jeden przycisk „Install maestro”`).toHaveCount(1);
    const idPanelu = (await przycisk.getAttribute("aria-controls")) ?? "";
    expect(idPanelu, `${opis}: aria-controls`).not.toBe("");
    panele.add(idPanelu);
    const panel = page.locator(`[id="${idPanelu}"]`);
    await expect(przycisk, `${opis}: zamknięty na starcie`).toHaveAttribute("aria-expanded", "false");
    await expect(panel, `${opis}: opcje ukryte na starcie`).toBeHidden();
    // Strzałka na przycisku: ⌄ przy zamkniętym, ⌃ (obrót o 180°) przy rozwiniętym.
    const strzalka = przycisk.locator("svg");
    await expect(strzalka, `${opis}: strzałka na przycisku`).toHaveCount(1);
    await expect(strzalka, `${opis}: strzałka ⌄ przy zamkniętym`).toHaveCSS("transform", "none");

    // Rozwinięcie: obie opcje, opis kopiowania i link do Claude.ai w nowej karcie.
    await przycisk.click();
    await expect(przycisk, `${opis}: rozwinięty`).toHaveAttribute("aria-expanded", "true");
    await expect(panel, `${opis}: opcje widoczne`).toBeVisible();
    const kopiuj = panel.getByRole("button", { name: dokladnie("Copy setup prompt") });
    await expect(kopiuj, `${opis}: „Copy setup prompt”`).toBeVisible();
    await expect(kopiuj, `${opis}: opis kopiowania`).toHaveAccessibleDescription(
      dokladnie("Paste into Claude Desktop → Code tab"),
    );
    await expect(panel.getByText(dokladnie("Paste into Claude Desktop → Code tab"))).toBeVisible();
    const claude = panel.getByRole("link", { name: dokladnie("Start in Claude.ai") });
    await expect(claude, `${opis}: „Start in Claude.ai”`).toBeVisible();
    await expect(claude, `${opis}: adres Claude.ai`).toHaveAttribute("href", ADRES_CLAUDE);
    await expect(claude, `${opis}: nowa karta`).toHaveAttribute("target", "_blank");
    await expect(claude, `${opis}: rel z noopener`).toHaveAttribute("rel", /(^|\s)noopener(\s|$)/);
    await expect(strzalka, `${opis}: strzałka ⌃ przy rozwiniętym`).toHaveCSS("transform", OBROT_180);

    // Wygląd opcji z makiety: ikony w ramce, linia z „Or start in your browser”, podpis i ↗.
    for (const [nazwa, opcja] of [
      ["kopiowanie", kopiuj],
      ["Claude.ai", claude],
    ] as const) {
      const ramka = opcja.locator(".inst-ico").filter({ visible: true });
      await expect(ramka, `${opis}: ikona ${nazwa} w ramce`).toHaveCount(1);
      await expect(ramka.locator("svg"), `${opis}: ikona ${nazwa}`).toBeVisible();
      expect(await ramka.evaluate((el) => getComputedStyle(el).borderTopWidth), `${opis}: ramka ikony ${nazwa}`).not.toBe("0px");
    }
    const podzial = panel.locator("p", { hasText: dokladnie("Or start in your browser") });
    await expect(podzial, `${opis}: podpis „Or start in your browser”`).toBeVisible();
    expect(await podzial.evaluate((el) => getComputedStyle(el).borderTopWidth), `${opis}: linia nad podpisem`).not.toBe("0px");
    const kolejnosc = await panel.evaluate((el) => Array.from(el.children).map((d) => (d.textContent ?? "").trim()));
    expect(kolejnosc[1], `${opis}: podpis między opcjami`).toBe("Or start in your browser");
    // Podpis i ↗ stoją w wierszu obok linku, żeby tekst linku był samym „Start in Claude.ai”.
    const wierszClaude = claude.locator("xpath=..");
    await expect(wierszClaude.getByText(dokladnie("Claude explains everything first")), `${opis}: podpis Claude.ai`).toBeVisible();
    await expect(wierszClaude.getByText(dokladnie("↗")), `${opis}: strzałka ↗`).toBeVisible();

    // Rozwinięte opcje mieszczą się w oknie, bez przewijania w bok.
    const ramka = await panel.boundingBox();
    const szerokoscOkna = page.viewportSize()?.width ?? 0;
    expect(ramka, `${opis}: ramka panelu`).not.toBeNull();
    expect(ramka!.x, `${opis}: lewa krawędź panelu w oknie`).toBeGreaterThanOrEqual(0);
    expect(ramka!.x + ramka!.width, `${opis}: prawa krawędź panelu w oknie`).toBeLessThanOrEqual(szerokoscOkna);
    const dokument = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dokument.scrollWidth, `${opis}: scrollWidth przy rozwiniętych opcjach`).toBeLessThanOrEqual(
      dokument.clientWidth,
    );

    // Kopiowanie: dokładnie prompt w schowku, zielony ptaszek z „Prompt copied” przez około 2 s.
    await page.evaluate(() => navigator.clipboard.writeText(""));
    const potwierdzenie = panel.getByRole("status");
    await expect(potwierdzenie, `${opis}: przed kopiowaniem bez „Prompt copied”`).not.toContainText("Prompt copied");
    await kopiuj.click();
    const poKliknieciu = Date.now();
    await expect(potwierdzenie, `${opis}: „Prompt copied”`).toHaveText(dokladnie("Prompt copied"));
    const ptaszek = potwierdzenie.locator("svg");
    await expect(ptaszek, `${opis}: ptaszek`).toBeVisible();
    const kolor = await ptaszek.evaluate((el) => getComputedStyle(el).color.match(/\d+/g)?.map(Number) ?? []);
    expect(kolor[1] > kolor[0] && kolor[1] > kolor[2], `${opis}: ptaszek zielony (${kolor.join(", ")})`).toBe(true);
    expect(await page.evaluate(() => navigator.clipboard.readText()), `${opis}: schowek`).toBe(PROMPT_INSTALACJI);
    // Cały wiersz opcji: ptaszek w ramce i „Prompt copied”, bez „Copy setup prompt”.
    const wiersz = panel.locator("button.inst-copy");
    expect(await potwierdzenie.evaluate((el) => !!el.closest("button.inst-copy")), `${opis}: potwierdzenie w wierszu opcji`).toBe(true);
    await expect(wiersz.getByText(dokladnie("Copy setup prompt")), `${opis}: „Copy setup prompt” ukryte po kopiowaniu`).toBeHidden();
    await expect(panel.getByText(dokladnie("Paste into Claude Desktop → Code tab")), `${opis}: podpis ukryty po kopiowaniu`).toBeHidden();
    const ramkaPtaszka = potwierdzenie.locator(".inst-ico");
    await expect(ramkaPtaszka, `${opis}: ptaszek w ramce`).toBeVisible();
    expect(await ramkaPtaszka.evaluate((el) => getComputedStyle(el).borderTopWidth), `${opis}: ramka ptaszka`).not.toBe("0px");
    await expect
      .poll(() => ptaszek.isVisible(), { intervals: [100], timeout: 5000, message: `${opis}: ptaszek znika` })
      .toBe(false);
    const czas = Date.now() - poKliknieciu;
    await expect(potwierdzenie, `${opis}: po zniknięciu bez „Prompt copied”`).not.toContainText("Prompt copied");
    expect(czas, `${opis}: ptaszek znika po około 2 s`).toBeGreaterThanOrEqual(1500);
    expect(czas, `${opis}: ptaszek znika po około 2 s`).toBeLessThanOrEqual(3500);
    await expect(kopiuj, `${opis}: wiersz wraca do „Copy setup prompt”`).toBeVisible();

    // Zamknięcie ponownym kliknięciem albo klawiszem Escape.
    if (zamknij === "Escape") {
      await page.keyboard.press("Escape");
      await expect(przycisk, `${opis}: fokus wraca na przycisk po Escape`).toBeFocused();
    } else {
      await przycisk.click();
    }
    await expect(przycisk, `${opis}: zamknięty (${zamknij})`).toHaveAttribute("aria-expanded", "false");
    await expect(panel, `${opis}: opcje ukryte (${zamknij})`).toBeHidden();
  }
  expect(panele.size, "każdy przycisk ma własny panel opcji").toBe(3);

  // Zamykanie jak w makiecie: kliknięcie poza menu i otwarcie menu w innym miejscu.
  const [naglowek, hero, dol] = miejsca.map(({ obszar }) => obszar.getByRole("button", { name: dokladnie("Install maestro") }));
  const panelPrzycisku = async (przycisk: typeof naglowek) =>
    page.locator(`[id="${(await przycisk.getAttribute("aria-controls")) ?? ""}"]`);
  await hero.click();
  await expect(await panelPrzycisku(hero), "hero: opcje widoczne").toBeVisible();
  await page.locator("h1").click();
  await expect(hero, "hero: zamknięty kliknięciem poza menu").toHaveAttribute("aria-expanded", "false");
  await expect(await panelPrzycisku(hero), "hero: opcje ukryte po kliknięciu poza menu").toBeHidden();
  await naglowek.click();
  await expect(naglowek, "nagłówek: rozwinięty").toHaveAttribute("aria-expanded", "true");
  await dol.click();
  await expect(dol, "sekcja na dole: rozwinięta").toHaveAttribute("aria-expanded", "true");
  await expect(naglowek, "nagłówek: zamknięty po otwarciu menu na dole").toHaveAttribute("aria-expanded", "false");
  await expect(await panelPrzycisku(naglowek), "nagłówek: opcje ukryte po otwarciu menu na dole").toBeHidden();
});
