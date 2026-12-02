// node scripts/przejscie-na-zywo.mjs — sprawdzenia na żywo przejścia na produkcję `przejscie-bezpieczenstwo`
// i `przejscie-odlozone` (CLAUDE.md, „## Sprawdzenie na żywo”). Uruchamia go tylko skrypt autopilota, bez powłoki;
// kroki agenta go nie uruchamiają, a test `tests/repo/przejscie-na-zywo.spec.ts` biegnie na atrapie Resend
// (`tests/repo/atrapa-resend.mjs`, `node --import`) i na stronie z katalogu tymczasowego. Bez zależności.
//
// - Wejście: NA_ZYWO_SCIEZKA (nazwa sprawdzenia), NA_ZYWO_MIEJSCE, NA_ZYWO_ADRES, NA_ZYWO_WYNIK (plik wyniku) i PORT
//   (tylko przed publikacją), jak w scripts/strona-na-zywo.mjs.
// - `przejscie-bezpieczenstwo`: wartości trzech plików z „## Dostępy” CLAUDE.md katalogu roboczego (trzymane tylko
//   w pamięci, nigdy wypisane); odczyt <adres>/ i <adres>/setup.md (200), ścieżek PLIKI_PRYWATNE (każda nie 200
//   i bez treści pliku z katalogu roboczego) i `GET https://api.resend.com/contacts` bez nagłówka `Authorization`
//   (401 albo 403); żadna treść ani nagłówek odpowiedzi nie ma żadnej z trzech wartości (adres e-mail bez względu
//   na wielkość liter, także z `%40`). Dowód mówi tylko, w której odpowiedzi i który rodzaj sekretu.
//   - `przed-publikacja` i `galaz-glowna`: `npm ci`, gdy nie ma node_modules, `npm run build` bez prefiksu adresu
//     i bez adresu funkcji zapisu, `out/` przez scripts/serwer-statyczny.mjs na 127.0.0.1:$PORT, sprawdzenie
//     i zatrzymanie serwera przed zapisem wyniku.
//   - `po-publikacji`: niczego nie instaluje ani nie uruchamia; czyta $NA_ZYWO_ADRES z parametrem omijającym pamięć
//     podręczną co CZEKANIE_CO_MS, aż <adres>/setup.md odpowie 200, najwyżej CZEKANIE_DO_MS, potem jedno pełne
//     sprawdzenie. Sekret w odpowiedzi albo plik prywatny z 200 to `nie przeszło` od razu, bez czekania.
// - `przejscie-odlozone`: czyta context/foundation/limitations.md z katalogu roboczego; `przeszło`, gdy żaden wpis,
//   którego pierwszy `- Status:` nie zaczyna się od „nieaktualne”, nie ma linii `- Termin: przed produkcją`;
//   inaczej `nie przeszło` z numerami i tytułami wpisów. Nie czyta sieci.
// - Wynik: plik NA_ZYWO_WYNIK i ta sama linia JSON na stdout. Kod 0 tylko przy `przeszło`. Sprawdzenia tylko
//   czytają, więc niczego nie tworzą i niczego nie sprzątają.

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";

const PRZESZLO = "przeszło";
const NIE_PRZESZLO = "nie przeszło";
const PRZED = "przed-publikacja";
const GALAZ = "galaz-glowna";
const PO = "po-publikacji";
const CZEKANIE_CO_MS = 15_000;
const CZEKANIE_DO_MS = 15 * 60_000;
const SERWER_DO_MS = 30_000;
const LIMIT_ZADANIA_MS = 30_000;

const BEZPIECZENSTWO = "przejscie-bezpieczenstwo";
const ODLOZONE = "przejscie-odlozone";

// Stany końcowe z pól `stan końcowy:` kroków 1 i 4 scenariusza w change.md zmiany przejscie-20261202-2231,
// znak w znak.
const STANY = {
  [BEZPIECZENSTWO]:
    "zapytanie bez logowania i bez uprawnień o chronione dane dostaje odmowę, a żadna odpowiedź nie ma sekretu",
  [ODLOZONE]: "rejestr ograniczeń nie ma obowiązującego wpisu z `- Termin: przed produkcją` bez decyzji właściciela",
};

const RESEND_HOST = "api.resend.com";
const RESEND_KONTAKTY = `https://${RESEND_HOST}/contacts`;
const USER_AGENT = "maestro-przejscie/1.0";
// Linie „## Dostępy” w CLAUDE.md: nazwa linii i rodzaj sekretu w dowodzie.
const DOSTEPY = [
  ["klucz API Resend", "klucz API Resend"],
  ["token API Cloudflare", "token API Cloudflare"],
  ["adres e-mail właściciela", "adres e-mail właściciela"],
];
const LINIA_ADRESU = "adres e-mail właściciela";
const PLIKI_PRYWATNE = ["/CLAUDE.md", "/.env", "/.git/config", "/worker/index.ts", "/context/foundation/start.md"];
const REJESTR = "context/foundation/limitations.md";
const TERMIN_PRZED_PRODUKCJA = "przed produkcją";

const sciezka = process.env.NA_ZYWO_SCIEZKA ?? "";
const miejsce = process.env.NA_ZYWO_MIEJSCE ?? "";
const adres = process.env.NA_ZYWO_ADRES ?? "";
const plikWyniku = process.env.NA_ZYWO_WYNIK ?? "";

function czytaj(plik) {
  try {
    return fs.readFileSync(plik, "utf8");
  } catch {
    return undefined;
  }
}

// --- „## Dostępy”: wartości plików bez wypisywania (sposób `dostep` z scripts/na-zywo.mjs) ---

// Linie `- <nazwa>: <wartość>` sekcji `naglowek` (do następnego `## `).
function linieSekcji(tekst, naglowek) {
  const linie = [];
  let wSekcji = false;
  for (const linia of tekst.split(/\r?\n/)) {
    if (linia.startsWith("## ")) {
      wSekcji = linia.trim() === naglowek;
      continue;
    }
    if (wSekcji && linia.startsWith("- ")) linie.push(linia);
  }
  return linie;
}

function wartoscLinii(linie, nazwa) {
  for (const linia of linie) {
    const dwukropek = linia.indexOf(":");
    if (dwukropek > 2 && linia.slice(2, dwukropek).trim() === nazwa) return linia.slice(dwukropek + 1).trim();
  }
  return undefined;
}

// Wartość pliku z linii `nazwa` w „## Dostępy” albo powód braku, bez treści pliku.
function dostep(claude, nazwa) {
  const sciezkaPliku = wartoscLinii(linieSekcji(claude, "## Dostępy"), nazwa)?.replace(/^`(.*)`$/, "$1").trim();
  if (!sciezkaPliku) return { brak: `brak linii „${nazwa}” ze ścieżką w ## Dostępy w CLAUDE.md` };
  const tresc = czytaj(sciezkaPliku);
  if (tresc === undefined) return { brak: `pliku z linii „${nazwa}” w ## Dostępy nie da się odczytać` };
  const wartosc = tresc.trim();
  return wartosc ? { wartosc } : { brak: `plik z linii „${nazwa}” w ## Dostępy jest pusty` };
}

/** Sekrety jako [rodzaj, formy do szukania, czy bez względu na wielkość liter]; wyjątek z powodem przy braku. */
function sekrety() {
  const claude = czytaj("CLAUDE.md");
  if (claude === undefined) throw new Error("brak pliku CLAUDE.md w katalogu roboczym");
  const lista = [];
  for (const [nazwa, rodzaj] of DOSTEPY) {
    const { wartosc, brak } = dostep(claude, nazwa);
    if (brak) throw new Error(brak);
    if (nazwa === LINIA_ADRESU) {
      const male = wartosc.toLowerCase();
      lista.push([rodzaj, [...new Set([male, encodeURIComponent(male).toLowerCase()])], true]);
    } else {
      lista.push([rodzaj, [wartosc], false]);
    }
  }
  return lista;
}

/** Rodzaje sekretów, które są w tekście odpowiedzi (treść i nagłówki). */
function znalezioneSekrety(tekst, lista) {
  const male = tekst.toLowerCase();
  return lista.filter(([, formy, bezWielkosci]) => formy.some((forma) => (bezWielkosci ? male : tekst).includes(forma)))
    .map(([rodzaj]) => rodzaj);
}

// --- przejscie-bezpieczenstwo ---

const czekaj = (ms) => new Promise((gotowe) => setTimeout(gotowe, ms));

/** Odpowiedź spod `url` (z parametrem omijającym pamięć podręczną, gdy `bezPamieci`): status i tekst z nagłówkami. */
async function odczyt(url, { bezPamieci = false, naglowki = {} } = {}) {
  const znak = url.includes("?") ? "&" : "?";
  const odpowiedz = await fetch(bezPamieci ? `${url}${znak}t=${Date.now()}` : url, {
    headers: { "User-Agent": USER_AGENT, ...naglowki },
    signal: AbortSignal.timeout(LIMIT_ZADANIA_MS),
  });
  const tresc = await odpowiedz.text();
  const linieNaglowkow = [...odpowiedz.headers].map(([nazwa, wartosc]) => `${nazwa}: ${wartosc}`).join("\n");
  return { status: odpowiedz.status, tresc, calosc: `${linieNaglowkow}\n\n${tresc}` };
}

/**
 * Jedno sprawdzenie strony pod `baza` (bez końcowego `/`): `twarde` (sekret albo plik prywatny z 200, bez czekania),
 * `miekkie` (strona jeszcze bez nowej wersji), `znalezione` (dowód) i czy `/setup.md` odpowiada 200.
 */
async function sprawdzStrone(baza, lista) {
  const twarde = [];
  const miekkie = [];
  const znalezione = [];
  let setupJest = false;
  for (const sciezkaStrony of ["/", "/setup.md"]) {
    const odp = await odczyt(`${baza}${sciezkaStrony}`, { bezPamieci: true });
    for (const rodzaj of znalezioneSekrety(odp.calosc, lista)) twarde.push(`${rodzaj} w ${sciezkaStrony}`);
    if (odp.status === 200) {
      znalezione.push(`${sciezkaStrony} 200`);
      if (sciezkaStrony === "/setup.md") setupJest = true;
    } else {
      miekkie.push(`${sciezkaStrony} odpowiada ${odp.status}, a ma 200`);
    }
  }
  for (const sciezkaPliku of PLIKI_PRYWATNE) {
    const odp = await odczyt(`${baza}${sciezkaPliku}`, { bezPamieci: true });
    for (const rodzaj of znalezioneSekrety(odp.calosc, lista)) twarde.push(`${rodzaj} w ${sciezkaPliku}`);
    const lokalny = czytaj(`.${sciezkaPliku}`)?.trim();
    if (odp.status === 200) twarde.push(`plik prywatny ${sciezkaPliku} odpowiada 200, a ma odmowę`);
    else if (lokalny && odp.tresc.includes(lokalny)) twarde.push(`odpowiedź ${odp.status} ${sciezkaPliku} ma treść pliku`);
    else znalezione.push(`${sciezkaPliku} ${odp.status} bez treści pliku`);
  }
  return { twarde, miekkie, znalezione, setupJest };
}

/** `GET /contacts` w Resend bez klucza: odmowa 401 albo 403 i odpowiedź bez sekretu. */
async function sprawdzResend(lista) {
  const odp = await odczyt(RESEND_KONTAKTY);
  const twarde = znalezioneSekrety(odp.calosc, lista).map((rodzaj) => `${rodzaj} w odpowiedzi ${RESEND_HOST} GET /contacts`);
  if (odp.status === 401 || odp.status === 403) {
    return { twarde, znalezione: [`${RESEND_HOST} GET /contacts bez klucza ${odp.status}`] };
  }
  twarde.push(`${RESEND_HOST} GET /contacts bez klucza odpowiada ${odp.status}, a ma 401 albo 403`);
  return { twarde, znalezione: [] };
}

function uruchom(polecenie, argumenty, env) {
  const wynik = spawnSync(polecenie, argumenty, { stdio: ["ignore", "inherit", "inherit"], env });
  if (wynik.status !== 0) {
    throw new Error(`${polecenie} ${argumenty.join(" ")} zakończyło się kodem ${wynik.status ?? wynik.signal ?? wynik.error}`);
  }
}

/** Budowa i serwer jak w scripts/strona-na-zywo.mjs, potem jedno sprawdzenie strony pod $NA_ZYWO_ADRES. */
async function bezpieczenstwoPrzed(baza, lista) {
  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port <= 0) throw new Error(`brak poprawnego PORT (${process.env.PORT ?? "brak"})`);
  if (!fs.existsSync("node_modules")) uruchom("npm", ["ci"], process.env);
  const envBudowy = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  delete envBudowy.NEXT_PUBLIC_BASE_PATH;
  delete envBudowy.NEXT_PUBLIC_WAITLIST_URL;
  uruchom("npm", ["run", "build"], envBudowy);

  const serwer = spawn(process.execPath, ["scripts/serwer-statyczny.mjs"], {
    stdio: ["ignore", "inherit", "inherit"],
    env: { ...process.env, E2E_PORT: String(port) },
  });
  let zakonczony = null;
  serwer.on("exit", (kod) => {
    zakonczony = kod;
  });
  try {
    const koniec = Date.now() + SERWER_DO_MS;
    let ostatni = null;
    while (Date.now() < koniec) {
      if (zakonczony !== null) throw new Error(`scripts/serwer-statyczny.mjs zakończył się kodem ${zakonczony}`);
      try {
        await odczyt(`${baza}/`);
        return await sprawdzStrone(baza, lista);
      } catch (blad) {
        ostatni = blad;
        await czekaj(500);
      }
    }
    throw new Error(`strona pod ${baza}/ nie odpowiedziała w ${SERWER_DO_MS / 1000} s: ${ostatni?.message ?? "brak odpowiedzi"}`);
  } finally {
    serwer.kill();
  }
}

/** Czekanie na nową wersję (`/setup.md` 200) z sprawdzeniem przy każdym odczycie; twarde braki kończą od razu. */
async function bezpieczenstwoPo(baza, lista) {
  const koniec = Date.now() + CZEKANIE_DO_MS;
  for (;;) {
    let stan;
    try {
      stan = await sprawdzStrone(baza, lista);
    } catch (blad) {
      stan = { twarde: [], miekkie: [`błąd odczytu: ${blad.message}`], znalezione: [], setupJest: false };
    }
    if (stan.twarde.length > 0 || stan.setupJest || Date.now() + CZEKANIE_CO_MS > koniec) return stan;
    console.log(`czekam na publikację (${stan.miekkie[0] ?? "brak /setup.md"})`);
    await czekaj(CZEKANIE_CO_MS);
  }
}

async function bezpieczenstwo(wynik) {
  if (!adres) throw new Error("brak NA_ZYWO_ADRES");
  const lista = sekrety();
  const baza = adres.replace(/\/+$/, "");
  wynik.uslugi = [new URL(baza).host, RESEND_HOST];
  let stan;
  if (miejsce === PRZED || miejsce === GALAZ) stan = await bezpieczenstwoPrzed(baza, lista);
  else if (miejsce === PO) stan = await bezpieczenstwoPo(baza, lista);
  else throw new Error(`nieznane miejsce ${JSON.stringify(miejsce)}`);
  const braki = [...stan.twarde, ...stan.miekkie];
  const znalezione = [...stan.znalezione];
  if (stan.twarde.length === 0) {
    const resend = await sprawdzResend(lista);
    braki.push(...resend.twarde);
    znalezione.push(...resend.znalezione);
  }
  const rodzaje = DOSTEPY.map(([, rodzaj]) => rodzaj).join(", ");
  wynik.dowod = `strona pod ${baza}/: ${znalezione.join("; ")}`;
  if (braki.length === 0) {
    wynik.dowod += `; żadna odpowiedź nie ma sekretu (${rodzaje})`;
    return { przeszlo: true, powod: "zapytania bez logowania i bez klucza dostają odmowę, a odpowiedzi nie mają sekretu" };
  }
  return { przeszlo: false, powod: braki.join("; ") };
}

// --- przejscie-odlozone ---

/** Wpisy rejestru: tytuł (nagłówek `## ` bez znaków) i linie `- ` pod nim. */
function wpisyRejestru(tekst) {
  const wpisy = [];
  for (const linia of tekst.split(/\r?\n/)) {
    if (linia.startsWith("## ")) wpisy.push({ tytul: linia.slice(3).trim(), linie: [] });
    else if (wpisy.length && linia.startsWith("- ")) wpisy.at(-1).linie.push(linia);
  }
  return wpisy;
}

async function odlozone(wynik) {
  const tekst = czytaj(REJESTR);
  if (tekst === undefined) throw new Error(`brak pliku ${REJESTR} w katalogu roboczym`);
  const wpisy = wpisyRejestru(tekst);
  const obowiazujace = wpisy.filter(({ linie }) => {
    const status = wartoscLinii(linie, "Status");
    return !(status ?? "").startsWith("nieaktualne");
  });
  const blokujace = obowiazujace.filter(({ linie }) =>
    linie.some((linia) => {
      const dwukropek = linia.indexOf(":");
      return dwukropek > 2 && linia.slice(2, dwukropek).trim() === "Termin"
        && linia.slice(dwukropek + 1).trim().startsWith(TERMIN_PRZED_PRODUKCJA);
    }));
  wynik.dowod = `rejestr ${REJESTR}: wpisy: ${wpisy.length}, obowiązujące: ${obowiazujace.length}, `
    + `obowiązujące z \`- Termin: ${TERMIN_PRZED_PRODUKCJA}\`: ${blokujace.length}`;
  if (blokujace.length === 0) {
    return { przeszlo: true, powod: `rejestr nie ma obowiązującego wpisu z \`- Termin: ${TERMIN_PRZED_PRODUKCJA}\`` };
  }
  return {
    przeszlo: false,
    powod: `obowiązujące wpisy z \`- Termin: ${TERMIN_PRZED_PRODUKCJA}\` bez zamknięcia: ${blokujace.map(({ tytul }) => tytul).join("; ")}`,
  };
}

// --- wynik ---

const SPRAWDZENIA = { [BEZPIECZENSTWO]: bezpieczenstwo, [ODLOZONE]: odlozone };

function zapisz(wynik) {
  const linia = JSON.stringify(wynik);
  if (plikWyniku) fs.writeFileSync(plikWyniku, `${linia}\n`, "utf8");
  console.log(linia);
}

async function main() {
  const wynik = {
    sciezka,
    miejsce,
    adres,
    ustawienia: "docelowe",
    atrapy: Array.isArray(globalThis.ATRAPY_NA_ZYWO) ? globalThis.ATRAPY_NA_ZYWO.map(String) : [],
    uslugi: [],
    stan_koncowy: STANY[sciezka] ?? "",
    dowod: "",
    sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
    wynik: NIE_PRZESZLO,
    powod: "",
  };
  const sprawdz = Object.hasOwn(SPRAWDZENIA, sciezka) ? SPRAWDZENIA[sciezka] : null;
  try {
    if (!sprawdz) throw new Error(`nieznane sprawdzenie ${JSON.stringify(sciezka)}`);
    const { przeszlo, powod } = await sprawdz(wynik);
    wynik.wynik = przeszlo ? PRZESZLO : NIE_PRZESZLO;
    wynik.powod = powod;
  } catch (blad) {
    wynik.powod = blad instanceof Error ? blad.message : String(blad);
  }
  if (!wynik.dowod) wynik.dowod = `brak dowodu: sprawdzenie skończyło się przed odczytem (${wynik.powod})`;
  zapisz(wynik);
  return wynik.wynik === PRZESZLO ? 0 : 1;
}

process.exitCode = await main();
