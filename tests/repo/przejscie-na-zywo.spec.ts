import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";

// Skrypt sprawdzeń przejścia (scripts/przejscie-na-zywo.mjs) bez sieci, w trybie `po-publikacji`: proces potomny
// z atrapą Resend ładowaną przez `node --import` (tests/repo/atrapa-resend.mjs, scenariusz `bez-klucza`),
// w katalogu tymczasowym z własnym CLAUDE.md, którego `## Dostępy` wskazuje pliki z atrapowymi wartościami,
// z własnym rejestrem ograniczeń i stroną w `out/` podawaną przez scripts/serwer-statyczny.mjs na 127.0.0.1.
// Test nie czyta plików z `## Dostępy` repo ani context/changes/.

const KORZEN = resolve(__dirname, "..", "..");
const SKRYPT = join(KORZEN, "scripts", "przejscie-na-zywo.mjs");
const SERWER = join(KORZEN, "scripts", "serwer-statyczny.mjs");
const ATRAPA = pathToFileURL(join(__dirname, "atrapa-resend.mjs")).href;
const KLUCZ = "klucz-atrapy-przejscia";
const TOKEN = "token-atrapy-cloudflare";
const WLASCICIEL = "Wlasciciel.Przejscia@Example.com";

// Pola `stan końcowy:` kroków 1 i 4 scenariusza w change.md zmiany przejscie-20261202-2231, znak w znak.
const STAN_BEZPIECZENSTWA =
  "zapytanie bez logowania i bez uprawnień o chronione dane dostaje odmowę, a żadna odpowiedź nie ma sekretu";
const STAN_ODLOZONYCH =
  "rejestr ograniczeń nie ma obowiązującego wpisu z `- Termin: przed produkcją` bez decyzji właściciela";

const STRONA = {
  "out/index.html": "<!doctype html><html><body><h1>maestro</h1></body></html>\n",
  "out/setup.md": "# Install maestro\n",
};
const REJESTR_ZAMKNIETY = [
  "# Rejestr ograniczeń aplikacji",
  "",
  "## D-001 Ograniczenie: wpis bez terminu",
  "- Co odłożone: coś na później.",
  "",
  "## D-002 Ograniczenie: zamknięta sprawa przed produkcją",
  "- Termin: przed produkcją",
  "- Status: nieaktualne (zamknięte w zmianie atrapy)",
  "",
].join("\n");
const WPIS_OTWARTY = [
  "## D-003 Ograniczenie: otwarta sprawa przed produkcją",
  "- Termin: przed produkcją",
  "- Status: obowiązuje",
  "",
].join("\n");

type Wynik = Record<string, unknown>;
type Przebieg = { kod: number | null; stdout: string; stderr: string; plikWyniku: string; wynik: Wynik | null; adres: string; wywolania: string[] };

function wolnyPort(): Promise<number> {
  return new Promise((rozwiaz, odrzuc) => {
    const serwer = createServer();
    serwer.once("error", odrzuc);
    serwer.listen(0, "127.0.0.1", () => {
      const adres = serwer.address();
      serwer.close(() => (typeof adres === "object" && adres ? rozwiaz(adres.port) : odrzuc(new Error("brak portu"))));
    });
  });
}

async function czekajNaSerwer(adres: string, serwer: ChildProcess): Promise<void> {
  const koniec = Date.now() + 10_000;
  while (Date.now() < koniec) {
    if (serwer.exitCode !== null) throw new Error(`serwer statyczny zakończył się kodem ${serwer.exitCode}`);
    try {
      await fetch(`${adres}/`);
      return;
    } catch {
      await new Promise((gotowe) => setTimeout(gotowe, 100));
    }
  }
  throw new Error("serwer statyczny nie odpowiedział w 10 s");
}

async function przebieg(sciezka: string, pliki: Record<string, string>): Promise<Przebieg> {
  const katalog = mkdtempSync(join(tmpdir(), "przejscie-na-zywo-"));
  let serwer: ChildProcess | null = null;
  try {
    const wartosci: Record<string, string> = { "resend-api-key": KLUCZ, "cloudflare-api-token": TOKEN, "owner-email": WLASCICIEL };
    for (const [nazwa, wartosc] of Object.entries(wartosci)) writeFileSync(join(katalog, nazwa), `${wartosc}\n`);
    const claude = [
      "# Projekt atrapy",
      "",
      "## Dostępy",
      "",
      `- klucz API Resend: ${join(katalog, "resend-api-key")}`,
      `- token API Cloudflare: \`${join(katalog, "cloudflare-api-token")}\``,
      `- adres e-mail właściciela: ${join(katalog, "owner-email")}`,
      "",
    ].join("\n");
    const wszystkie: Record<string, string> = { "CLAUDE.md": claude, ...pliki };
    for (const [plik, tresc] of Object.entries(wszystkie)) {
      mkdirSync(dirname(join(katalog, plik)), { recursive: true });
      writeFileSync(join(katalog, plik), tresc === "<CLAUDE.md>" ? claude : tresc);
    }

    const port = await wolnyPort();
    const adres = `http://127.0.0.1:${port}`;
    if (existsSync(join(katalog, "out", "index.html"))) {
      serwer = spawn(process.execPath, [SERWER], { cwd: katalog, env: { ...process.env, E2E_PORT: String(port) }, stdio: "ignore" });
      await czekajNaSerwer(adres, serwer);
    }
    const plikWyniku = join(katalog, "wynik.json");
    const zapisAtrapy = join(katalog, "atrapa.jsonl");
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      PORT: String(port),
      NA_ZYWO_SCIEZKA: sciezka,
      NA_ZYWO_MIEJSCE: "po-publikacji",
      NA_ZYWO_ADRES: adres,
      NA_ZYWO_WYNIK: plikWyniku,
      ATRAPA_RESEND_SCENARIUSZ: "bez-klucza",
      ATRAPA_RESEND_ZAPIS: zapisAtrapy,
    };
    delete env.NODE_OPTIONS;
    const proces = await new Promise<{ kod: number | null; stdout: string; stderr: string }>((rozwiaz) => {
      const potomny = spawn(process.execPath, ["--import", ATRAPA, SKRYPT], { cwd: katalog, env });
      let stdout = "";
      let stderr = "";
      potomny.stdout.on("data", (czesc) => (stdout += czesc));
      potomny.stderr.on("data", (czesc) => (stderr += czesc));
      const limit = setTimeout(() => potomny.kill(), 30_000);
      potomny.on("close", (kod) => {
        clearTimeout(limit);
        rozwiaz({ kod, stdout, stderr });
      });
    });
    const tekstWyniku = existsSync(plikWyniku) ? readFileSync(plikWyniku, "utf8") : "";
    const wywolania = existsSync(zapisAtrapy)
      ? readFileSync(zapisAtrapy, "utf8")
          .split("\n")
          .filter(Boolean)
          .map((linia) => {
            const { metoda, sciezka: sciezkaResend } = JSON.parse(linia) as { metoda: string; sciezka: string };
            return `${metoda} ${sciezkaResend}`;
          })
      : [];
    return {
      ...proces,
      plikWyniku: tekstWyniku,
      wynik: tekstWyniku ? (JSON.parse(tekstWyniku) as Wynik) : null,
      adres,
      wywolania,
    };
  } finally {
    serwer?.kill();
    rmSync(katalog, { recursive: true, force: true });
  }
}

// stdout, stderr i plik wyniku bez klucza, tokenu i adresu właściciela (w każdej wielkości liter i z `%40`).
function bezSekretow(p: Przebieg): void {
  for (const [nazwa, tekst] of [
    ["stdout", p.stdout],
    ["stderr", p.stderr],
    ["plik wyniku", p.plikWyniku],
  ]) {
    const male = tekst.toLowerCase();
    expect(tekst, `${nazwa} bez klucza`).not.toContain(KLUCZ);
    expect(tekst, `${nazwa} bez tokenu`).not.toContain(TOKEN);
    expect(male, `${nazwa} bez adresu właściciela`).not.toContain(WLASCICIEL.toLowerCase());
    expect(male, `${nazwa} bez adresu właściciela z %40`).not.toContain(encodeURIComponent(WLASCICIEL).toLowerCase());
  }
}

// Pola wyniku w kontrakcie autopilota, wspólne dla „przeszło” i „nie przeszło”.
function kontrakt(p: Przebieg, sciezka: string, stan: string): Wynik {
  const opis = `stdout:\n${p.stdout}\nstderr:\n${p.stderr}`;
  expect(p.wynik, opis).not.toBeNull();
  const wynik = p.wynik as Wynik;
  expect(p.stdout.trim()).toBe(p.plikWyniku.trim());
  expect(wynik).toMatchObject({
    sciezka,
    miejsce: "po-publikacji",
    adres: p.adres,
    ustawienia: "docelowe",
    atrapy: ["api.resend.com"],
    stan_koncowy: stan,
    sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
  });
  expect(String(wynik.dowod).trim()).not.toBe("");
  return wynik;
}

test.setTimeout(60_000);

test("skrypt przejścia — przejscie-bezpieczenstwo daje przeszło przy odmowie bez klucza i nie przeszło przy sekrecie albo pliku prywatnym z 200", async () => {
  const dobra = await przebieg("przejscie-bezpieczenstwo", STRONA);
  const wynik = kontrakt(dobra, "przejscie-bezpieczenstwo", STAN_BEZPIECZENSTWA);
  expect(dobra.kod, `stdout:\n${dobra.stdout}\nstderr:\n${dobra.stderr}`).toBe(0);
  expect(wynik.wynik).toBe("przeszło");
  expect(wynik.uslugi).toEqual([new URL(dobra.adres).host, "api.resend.com"]);
  const dowod = String(wynik.dowod);
  for (const fragment of ["/ 200", "/setup.md 200", "/CLAUDE.md 404", "/.env 404", "/.git/config 404", "/worker/index.ts 404", "/context/foundation/start.md 404", "api.resend.com GET /contacts bez klucza 401"]) {
    expect(dowod).toContain(fragment);
  }
  expect(dobra.wywolania).toEqual(["GET /contacts"]);
  bezSekretow(dobra);

  // Adres właściciela innymi wielkimi literami w treści strony: „nie przeszło” od razu, bez wartości w wyniku.
  const sekret = await przebieg("przejscie-bezpieczenstwo", {
    ...STRONA,
    "out/index.html": `<!doctype html><html><body><a href="mailto:${WLASCICIEL.toUpperCase()}">kontakt</a></body></html>\n`,
  });
  const wynikSekretu = kontrakt(sekret, "przejscie-bezpieczenstwo", STAN_BEZPIECZENSTWA);
  expect(sekret.kod).not.toBe(0);
  expect(wynikSekretu.wynik).toBe("nie przeszło");
  expect(String(wynikSekretu.powod)).toContain("adres e-mail właściciela w /");
  bezSekretow(sekret);

  // CLAUDE.md projektu podany ze strony z 200: „nie przeszło” od razu.
  const prywatny = await przebieg("przejscie-bezpieczenstwo", { ...STRONA, "out/CLAUDE.md": "<CLAUDE.md>" });
  const wynikPrywatnego = kontrakt(prywatny, "przejscie-bezpieczenstwo", STAN_BEZPIECZENSTWA);
  expect(prywatny.kod).not.toBe(0);
  expect(wynikPrywatnego.wynik).toBe("nie przeszło");
  expect(String(wynikPrywatnego.powod)).toContain("plik prywatny /CLAUDE.md odpowiada 200");
  bezSekretow(prywatny);
});

test("skrypt przejścia — przejscie-odlozone daje przeszło bez obowiązującego wpisu „przed produkcją” i nie przeszło z jego numerem", async () => {
  const zamkniety = await przebieg("przejscie-odlozone", { "context/foundation/limitations.md": REJESTR_ZAMKNIETY });
  const wynik = kontrakt(zamkniety, "przejscie-odlozone", STAN_ODLOZONYCH);
  expect(zamkniety.kod, `stdout:\n${zamkniety.stdout}\nstderr:\n${zamkniety.stderr}`).toBe(0);
  expect(wynik.wynik).toBe("przeszło");
  expect(wynik.uslugi).toEqual([]);
  expect(String(wynik.dowod)).toContain("wpisy: 2, obowiązujące: 1, obowiązujące z `- Termin: przed produkcją`: 0");
  expect(zamkniety.wywolania).toEqual([]);

  const otwarty = await przebieg("przejscie-odlozone", {
    "context/foundation/limitations.md": `${REJESTR_ZAMKNIETY}\n${WPIS_OTWARTY}`,
  });
  const wynikOtwartego = kontrakt(otwarty, "przejscie-odlozone", STAN_ODLOZONYCH);
  expect(otwarty.kod).not.toBe(0);
  expect(wynikOtwartego.wynik).toBe("nie przeszło");
  const powod = String(wynikOtwartego.powod);
  expect(powod).toContain("D-003 Ograniczenie: otwarta sprawa przed produkcją");
  expect(powod).not.toContain("D-002");
  expect(otwarty.wywolania).toEqual([]);
});
