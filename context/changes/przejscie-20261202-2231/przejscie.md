# Przejście na produkcję: c01146a..c410673

Wyniki oparte na przeczytaniu całej różnicy `git diff c01146a..c410673` (43 pliki, +2441/−487), nie tylko commitów tej zmiany, i na faktach z `research.md`. Kod, który idzie do ludzi: `.github/workflows/pages.yml` (jedna linia), `app/page.tsx`, `app/globals.css`, `components/interactive.tsx`, `lib/content.ts`, usunięty `lib/waitlist.ts`, nowy `public/setup.md`; reszta to skrypty i testy uruchamiane lokalnie (`scripts/`, `tests/`, `playwright.config.ts`, `package.json`, skrypt `verify`) i dokumenty. `worker/` nie zmienia się w zakresie.

## Bezpieczeństwo

- Logowanie i uprawnienia: strona to pliki statyczne na GitHub Pages bez logowania, kont i chronionych danych (`context/foundation/dane-testowe.json`). Strona nie woła już funkcji zapisu: `lib/waitlist.ts` usunięty, formularz zastąpiony przyciskiem „Install maestro” (`components/interactive.tsx`, `InstallButton`), który tylko kopiuje prompt do schowka i otwiera Claude.ai w nowej karcie z `rel="noopener noreferrer"`.
- Sekrety: test „zbudowana strona” (`tests/repo/zbudowana-strona.spec.ts`) sprawdza, że `out/` nie ma `api.resend.com`, nazwy `RESEND_API_KEY` ani adresu funkcji zapisu; `npm run verify` kończy się skanem `gitleaks` całej historii git i plików do commita. Zakres nie dodaje żadnego sekretu ani nazwy sekretu.
- `public/setup.md` (instrukcja, którą pobiera i wykonuje Claude odwiedzającego): nie prosi o hasła ani numer karty, nic nie kupuje, przed „Yes” pozwala tylko pobrać ten plik i cennik Hostinger, wymaga zgody w rozmowie przed każdą z czterech akcji (connector Hostinger, klucz SSH, instalacja systemu, instalator), zakazuje `vps_virtual-machines_recreate`/`setup` na serwerze z maestro, bierze polecenie instalatora z README najnowszego wydania `lukeblonski/maestro-install`, które pobiera przypiętą wersję i sprawdza jej SHA-256, a kody logowania nie trafiają do plików. Łańcuch zaufania: kto zmieni `https://runmaestro.si/setup.md` (repo `www-maestro` → `pages.yml` → GitHub Pages) albo wydanie `lukeblonski/maestro-install`, ten steruje serwerem odwiedzającego; oba są kontami właściciela, a publikację strony pilnuje `## Wdrożenie` i autopilot. To projekt produktu, nie luka.
- Funkcja zapisu (`worker/index.ts`, bez zmian w zakresie): dalej publikowana przez job `worker` w `pages.yml`, z limitami (5 na minutę i 10 na dobę z jednego IP, 90 na dobę wszystkich), polem-pułapką, sprawdzeniem `Origin` starej strony `https://lukeblonski.github.io` i odpowiedzią tylko `{ ok }`, bez zwracania danych; klucz Resend i adres właściciela tylko w sekretach funkcji. Że strona jej już nie woła, a ona dalej przyjmuje zapisy, opisuje nowy wpis D-025 w `context/foundation/limitations.md` (bez terminu „przed produkcją”).
- `pages.yml`: jedyna zmiana to `NEXT_PUBLIC_BASE_PATH: ""` (publikacja pod adresem głównym `runmaestro.si`); `permissions: {}` na poziomie workflow i uprawnienia jobów (`contents: read`; `pages: read`; `pages: write`, `id-token: write` tylko w `deploy`) bez zmian, akcja `cloudflare/wrangler-action` dalej przypięta do SHA.
- Skrypty lokalne: `scripts/serwer-statyczny.mjs` słucha tylko na `127.0.0.1` i odrzuca ścieżki poza `out/`; `scripts/strona-na-zywo.mjs` nie czyta plików z `## Dostępy`.
- Sprawdzenie na żywo `przejscie-bezpieczenstwo` (`node scripts/przejscie-na-zywo.mjs`): `/` i `/setup.md` odpowiadają 200, ścieżki plików prywatnych repo (`/CLAUDE.md`, `/.env`, `/.git/config`, `/worker/index.ts`, `/context/foundation/start.md`) nie dają 200 ani treści pliku, `GET https://api.resend.com/contacts` bez klucza dostaje 401 albo 403, a żadna odpowiedź nie ma wartości klucza Resend, tokenu Cloudflare ani adresu właściciela.
- Rejestr: `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` daje „OK: brak otwartej sprawy A; wpisy: 25, wpisy bezpieczeństwa: 0, otwarte sprawy B: 0”.
- Pełne sprawdzenie bezpieczeństwa całego zakresu robi też przegląd kodu tej zmiany (`reviews/impl-review.md`); jego uwagi blokujące produkcję poprawia triage tej zmiany (P5).
- wynik: przeszło

## Dane

- Układ danych się nie zmienia: strona nie ma danych, `worker/` (kontakty Resend z dawnych zapisów i stan limitów w Durable Object `LimitZapisow`, `worker/wrangler.toml`) nie zmienia się w zakresie, więc produkcja startuje bez przeniesienia danych i bez porównania; nie ma liczb wierszy ani sum kontrolnych do porównania.
- Pola `- przeniesienie: brak` i `- porównanie: brak` w `## Wdrożenie` w `CLAUDE.md` dopisuje sesja główna za zgodą człowieka (wiersz ręczny 2.5 planu); `brak` nie zmienia działania autopilota, który przy `kopia: brak` daje krokom `przejscie-dane` i `przejscie-kopia` „nie dotyczy”.
- Dane testowe wersji próbnej (`context/foundation/dane-testowe.json`) to tylko uwaga „strona to same pliki statyczne bez danych”, bez rekordów, więc nic z nich nie trafia na produkcję; budowa strony (`out/`) nie zawiera danych testowych.
- Ten opis nie zawiera treści kontaktów ani adresów.
- wynik: przeszło

## Kopia i powrót

- `## Wdrożenie` w `CLAUDE.md` ma `- kopia: brak` i `- przywrócenie: brak` (commit `c410673`, zgoda człowieka): strona nie ma danych, a kontakty żyją w Resend i przejście ich nie zmienia, więc nie ma czego kopiować przed wdrożeniem.
- Droga powrotu do poprzedniej wersji: cofnięcie scalenia na `main` (`git revert`) i publikacja poprzedniej wersji przez `pages.yml` (`push` na `main` albo `workflow_dispatch`); dane w Resend zostają nietknięte. Zastrzeżenie: wersja `c01146a` jest budowana z prefiksem `/www-maestro`, więc pod domeną `runmaestro.si` ma zepsute zasoby (stan produkcji sprzed przejścia, `research.md`) i bez `setup.md`.
- wynik: przeszło

## Odłożone sprawy

- `context/foundation/limitations.md` ma 25 wpisów (D-001…D-025) i żadnej linii `- Termin:`, więc nie ma wpisu „przed produkcją” do zamknięcia ani przyjęcia przez właściciela.
- `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .`: „OK: brak otwartej sprawy A; wpisy: 25, wpisy bezpieczeństwa: 0, otwarte sprawy B: 0” (D-001, D-004 i D-014 nie mają linii `- Kategoria:`, `- Termin:` ani reguły bezpieczeństwa w `- Podstawa:`).
- Nowy wpis D-025 (funkcja zapisu dalej publikowana, choć strona jej nie woła) jest bez `- Kategoria:` i bez `- Termin:`, więc nie blokuje przejścia.
- Sprawdzenie na żywo `przejscie-odlozone` (`node scripts/przejscie-na-zywo.mjs`) czyta rejestr i nie przechodzi, gdy obowiązujący wpis ma `- Termin: przed produkcją`.
- wynik: przeszło
