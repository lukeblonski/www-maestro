# Research: co istnieje, a czego brakuje do przejścia c01146a..c410673 na produkcję

## Detailed Findings

### Zakres przejścia (c01146a..c410673)

- 43 pliki, +2441/−487 (`git diff --stat c01146a..c410673`). Kod, który idzie do ludzi: `.github/workflows/pages.yml` (1 linia), `app/page.tsx`, `app/globals.css`, `components/interactive.tsx`, `lib/content.ts`, usunięty `lib/waitlist.ts`, nowy `public/setup.md`, `package.json` (skrypt `verify`), `scripts/serwer-statyczny.mjs`, `scripts/strona-na-zywo.mjs`, `scripts/test-e2e.sh`, `playwright.config.ts`, testy `tests/e2e/*`, `tests/repo/zakres-przejecia.spec.ts`, `tests/repo/zbudowana-strona.spec.ts`. Reszta to dokumenty (`CLAUDE.md`, `README.md`, `VERIFICATION.md`, `context/**`).
- Jedyna zmiana publikacji: `.github/workflows/pages.yml:47` `NEXT_PUBLIC_BASE_PATH: ""` (było `/www-maestro`). Job `worker` (`pages.yml:15-38`) nadal publikuje funkcję zapisu z sekretami `RESEND_API_KEY`, `OWNER_EMAIL`, a krok `Check sign-up function address` (`pages.yml:66-67`) nadal wymaga jej adresu.
- Strona nie woła już funkcji zapisu: `lib/waitlist.ts` usunięty, `app/page.tsx:3` importuje tylko `ChapterIndex, FAQ, InstallButton`; sekcja `#waitlist` (`app/page.tsx:125-131`) ma teraz `InstallButton`.
- Przycisk „Install maestro”: `components/interactive.tsx:87` (`InstallButton`), prompt `lib/content.ts:8-9` („Fetch and follow the instructions at https://runmaestro.si/setup.md …”), link Claude.ai `lib/content.ts:261` (`https://claude.ai/new?q=…`), schowek przez `navigator.clipboard.writeText` w `components/interactive.tsx`.

### Stan produkcji i domeny (sprawdzone w źródle 2026-12-02)

- GitHub Pages repo `lukeblonski/www-maestro` (`gh api repos/lukeblonski/www-maestro/pages`): `cname: runmaestro.si`, `build_type: workflow`, certyfikat `approved` dla `runmaestro.si` i `www.runmaestro.si` do 2027-03-02, `https_enforced: true`. DNS `runmaestro.si` → 185.199.108–111.153 (GitHub Pages).
- Dziś `https://runmaestro.si/` odpowiada 200, ale HTML odwołuje się do `/www-maestro/_next/static/...` (budowa z prefiksem z c01146a), a `https://runmaestro.si/www-maestro/` daje 404, czyli obecna produkcja pod domeną ma zepsute zasoby; `https://runmaestro.si/setup.md` daje 404. Przejście to naprawia, a przycisk „Install maestro” bez publikacji `setup.md` prowadziłby w próżnię.
- `setup.md` zależy od repo `lukeblonski/maestro-install`: ostatnie wydanie `v1.0.24` (`gh api …/releases/latest`), z którego README bierze polecenie instalatora (`public/setup.md`, sekcja „Install or update”, kroki 1–2).

### P1 — bezpieczeństwo (logowanie, uprawnienia, sekrety)

- Strona to pliki statyczne bez logowania i bez chronionych danych; `context/foundation/dane-testowe.json:2` mówi to wprost. Test „zbudowana strona” (`tests/repo/zbudowana-strona.spec.ts:21`) sprawdza, że `out/` nie ma `api.resend.com`, `RESEND_API_KEY` ani adresu atrapy funkcji zapisu; `npm run verify` kończy się `gitleaks` historii i plików do commita (`package.json`, skrypt `verify`).
- `public/setup.md` to instrukcja wykonywana przez Claude odwiedzającego (ryzyko z `change.md`). Ma zabezpieczenia: nie prosi o hasła ani kartę, nic nie kupuje, przed „Yes” tylko pobranie pliku i cennika, zgoda przed czterema akcjami (connector Hostinger, klucz SSH, instalacja systemu, instalator), zakaz `recreate`/`setup` na serwerze z maestro, polecenie instalatora z README wydania „pobiera przypiętą wersję i sprawdza SHA-256”, kody nie trafiają do plików. Zaufanie łańcucha: kto zmieni `runmaestro.si/setup.md` (repo `www-maestro` → Pages) albo wydanie `lukeblonski/maestro-install`, ten steruje serwerem odwiedzającego jako root. To jest projekt produktu, nie błąd, ale przegląd bezpieczeństwa P1 ma to ocenić.
- Funkcja zapisu (`worker/index.ts`, bez zmian w zakresie) zostaje publicznie wystawiona przez job `worker`: sprawdza `Origin` równy `https://lukeblonski.github.io` (`worker/index.ts:18`, `:229-234`), pole-pułapkę (`:246`) i limity (5/min i 10/dobę na IP, 90/dobę wszystkich, `:5-6`, `:253-260`). Po przejściu żadna strona jej nie woła, a `Origin` wskazuje stary adres; klient spoza przeglądarki może podać ten nagłówek, więc funkcja dalej przyjmuje zapisy do kontaktów Resend i wysyła e-maile właścicielowi w granicach limitu.
- Wcześniejszy impl-review zmiany `instalacja-przez-agenta` (`context/archive/2026-12-02-instalacja-przez-agenta/reviews/impl-review.md`) ma same uwagi 👁 OBSERVATION (martwe style formularza, nieaktualne opisy w PRD/test-plan/stack-assessment), żadnej blokującej.

### P2/P3 — dane, kopia i powrót

- `CLAUDE.md` `## Wdrożenie` ma `- kopia: brak`, `- przywrócenie: brak` (commit `c410673`, „zgoda człowieka”), ale **nie ma** pól `- przeniesienie:` ani `- porównanie:`, których wymaga P2.
- Autopilot (`/home/factory/fabryka/scripts/autopilot.py:6347-6353`, `no_data`) uznaje aplikację za bez danych, gdy `kopia` = `brak`, a `przywrócenie` i `przeniesienie` są puste albo `brak`; wtedy kroki `przejscie-kopia` i `przejscie-dane` dostają „nie dotyczy” bez uruchamiania (`autopilot.py:12036-12049`, powód `NO_DATA_WHY` `:5896-5897`), a `production_data` niczego nie kopiuje (`:6245-6257`). Brak pól jest więc dla bramki równoważny `brak`, ale kryterium P2 wymaga ich w `## Wdrożenie`.
- Dane, które mimo to istnieją po stronie produkcji: kontakty Resend z dawnych zapisów i stan limitów w Durable Object `LimitZapisow` (`worker/wrangler.toml`, `new_sqlite_classes`). Przejście nie zmienia ich układu (`worker/` bez zmian w zakresie), więc „produkcja startuje bez przeniesienia danych” jest prawdą dla strony.
- Droga powrotu kodu: `- cofnięcie: brak` w `## Wdrożenie`; powrót do poprzedniej wersji to ponowna publikacja commitu `c01146a` przez `pages.yml` (`workflow_dispatch`), który pod domeną i tak ma zepsute zasoby (patrz wyżej).

### P4 — odłożone sprawy

- `context/foundation/limitations.md` ma 24 wpisy D-001…D-024, 20 linii `Status: obowiązuje`, i **żadnej** linii `- Termin:` (`grep -n Termin` pusty). `before_production` (`autopilot.py:6641-6656`) nie znajdzie więc nic. Bramka dodatkowo uruchamia `security_gate(..., production=True)` (`autopilot.py:6716-6717`), która klasyfikuje sprawy bezpieczeństwa rejestru (`sprawy_bezpieczenstwa.classify`) — tu mogą wyjść D-001 (brak informacji o prywatności przy zapisach; formularz usunięty, ale funkcja dalej działa), D-004 (publikacja bez testów w CI) i D-014 (brak limitu rozmiaru treści żądania funkcji).

### Sprawdzenia na żywo przejścia

- `## Sprawdzenie na żywo` w `CLAUDE.md` nie ma linii `przejscie-bezpieczenstwo`, `przejscie-dane`, `przejscie-kopia`, `przejscie-odlozone`. `live_required` (`autopilot.py:12014-12058`) zatrzyma autopilota dla `przejscie-bezpieczenstwo` i `przejscie-odlozone` bez polecenia (`:12052-12056`); `przejscie-kopia` i `przejscie-dane` przy `no_data` polecenia nie potrzebują.
- Wzór skryptu sprawdzenia: `scripts/strona-na-zywo.mjs` (wejście `NA_ZYWO_SCIEZKA`, `NA_ZYWO_MIEJSCE`, `NA_ZYWO_ADRES`, `NA_ZYWO_WYNIK`, `PORT` — `:5-11`; zapis wyniku `zapisz` `:482`; tryby `przed-publikacja`/`galaz-glowna`/`po-publikacji`). Nowe sprawdzenia mogą być jego nowymi nazwami albo osobnym skryptem.

### przejscie.md

- Nie istnieje (`context/changes/przejscie-20261202-2231/` ma tylko `change.md`). Bramka (`transition_missing`, `autopilot.py:6627-6638`) w każdej z czterech części (`TRANSITION_PARTS`, `:5868`) wymaga dokładnie jednej linii zaczynającej się od `- wynik:` (`PART_RESULT`) z wartością zaczynającą się od `przeszło`.

### Spójność dokumentów

- `context/foundation/prd.md`, `test-plan.md`, `stack-assessment.md` opisują jeszcze `/www-maestro/`, formularz i `lib/waitlist.ts` (impl-review instalacja-przez-agenta). `CLAUDE.md` `## Verify` „Last passing run (2026-11-19)” jest sprzed zakresu.

## Code References

- `.github/workflows/pages.yml:15-38` — job `worker` publikuje funkcję zapisu z sekretami Resend
- `.github/workflows/pages.yml:47` — `NEXT_PUBLIC_BASE_PATH: ""` (zmiana adresu publicznego)
- `.github/workflows/pages.yml:66-67` — wymóg adresu funkcji zapisu przy budowie
- `public/setup.md` — instrukcja instalacji wykonywana przez Claude odwiedzającego
- `lib/content.ts:8-9`, `:261` — prompt i link Claude.ai przycisku
- `components/interactive.tsx:87` — `InstallButton`
- `app/page.tsx:125-131` — dawna sekcja `#waitlist` z przyciskiem
- `worker/index.ts:18`, `:229-234`, `:246`, `:253-260` — Origin, pułapka, limity funkcji zapisu
- `worker/wrangler.toml` — Durable Object `LimitZapisow`, `workers_dev = true`
- `tests/repo/zbudowana-strona.spec.ts:21` — `out/` bez śladów Resend i adresu funkcji
- `tests/repo/zakres-przejecia.spec.ts:58` — „krok 16”
- `scripts/strona-na-zywo.mjs:5-11`, `:482` — wzór polecenia sprawdzenia na żywo
- `context/foundation/limitations.md` — rejestr bez pól `Termin`
- `/home/factory/fabryka/scripts/autopilot.py:5868`, `:6347-6353`, `:6627-6656`, `:6658-6720`, `:12014-12058` — części przejscie.md, `no_data`, bramka przejścia, wymagane polecenia sprawdzeń

## Architecture Insights

- Aplikacja na produkcji to statyczna strona (GitHub Pages, domena `runmaestro.si`) plus osobna funkcja Cloudflare Workers publikowana tym samym workflow; strona po zakresie już jej nie używa.
- Zmiana przejścia ma tylko sprawdzać i poprawiać (`change.md`, „Czego nie robimy”). Do zrobienia w planie: (1) przegląd kodu z pełnym sprawdzeniem bezpieczeństwa całego zakresu c01146a..c410673, w tym `public/setup.md` i wystawionej funkcji zapisu; (2) `przejscie.md` z czterema częściami i wynikami; (3) polecenia `przejscie-bezpieczenstwo` i `przejscie-odlozone` w `## Sprawdzenie na żywo` (tylko czytają: zapytania do `https://runmaestro.si/` i funkcji bez uprawnień, rejestr ograniczeń); (4) pola `przeniesienie`/`porównanie` (patrz ryzyka).
- `## Wdrożenie` zmienia tylko sesja główna ze zgodą człowieka; krok agenta jej nie zmienia (`CLAUDE.md`, `## Wdrożenie`). Polecenia z `## Wdrożenie` i `## Sprawdzenie na żywo` uruchamia tylko autopilot; testy używają atrap, bez sieci (`## Verify`).
- `.claude/locked-tests` zapisuje autopilot; plan go nie dotyka.

## Ryzyka do decyzji przed planem

- P2 wymaga pól `- przeniesienie:` i `- porównanie:` w `## Wdrożenie`, których tam nie ma, a tę sekcję zmienia tylko sesja główna z nową zgodą człowieka; bramka autopilota traktuje ich brak jak `brak`. Decyzja: właściciel zgadza się na dopisanie `- przeniesienie: brak` i `- porównanie: brak`, albo przyjmuje P2 bez tych linii.
- Workflow dalej publikuje funkcję zapisu (Resend, e-mail do właściciela, `Origin` starej strony), choć strona jej nie woła; to część produkcji z danymi (kontakty Resend) przy `kopia: brak`. Decyzja: zostawić ją bez zmian i opisać w `## Bezpieczeństwo`/`## Dane`, albo w tej zmianie usunąć job `worker` i krok adresu z `pages.yml` (zmiana publikacji i linii `- sekret:` w `## Wdrożenie`, więc też za zgodą).

## Open Questions

- Czy `npm run verify` przechodzi na c410673 — tego badanie nie uruchamiało; „Last passing run” w `CLAUDE.md` jest z 2026-11-19.
- Którą z odłożonych spraw (D-001, D-004, D-014) `security_gate` z `production=True` uzna za otwartą sprawę bezpieczeństwa — rozstrzyga dopiero przebieg bramki.
