Dopóki context/foundation/start.md nie ma sekcji „## Lista końcowa”, przy prośbie o budowę albo zmianę sesja czyta /home/factory/fabryka/docs/start-projektu.md i działa według niego.
Gdy człowiek w rozmowie mówi „zrób zmianę”, „zrób <ID kawałka>”, „zrób kolejny kawałek”, „kontynuuj <change-id>” albo „co się dzieje?”, albo gdy kończy się wywołanie autopilota uruchomione w tle, sesja czyta /home/factory/fabryka/docs/sesja-glowna.md i działa według niego. Krok claude -p autopilota (ma w środowisku zmienną AUTOPILOT_KROK) tego nie robi i nie uruchamia autopilota.

## Verify

Uruchom `npm ci && npm run verify` przed każdym commitem. Polecenie sprawdza typy, buduje stronę bez prefiksu adresu (pod adres główny, tak jak publikacja) z adresem atrapy funkcji zapisu `NEXT_PUBLIC_WAITLIST_URL=https://zapis.atrapa.invalid/`, uruchamia bez przeglądarki testy projektu `repo` i skanuje programem `gitleaks` historię git oraz pliki przygotowane do commita. Testy `repo` to: testy funkcji zapisu z `worker/` na atrapie Resend, bez sieci („funkcja zapisu — …”; wyjątek: z adresem usługi w `RESEND_URL`, który podaje bramka przed scaleniem, testy „poprawny zapis” i „User-Agent” wołają usługę spod tego adresu, z plikiem klucza testowego w `RESEND_KLUCZ_TESTOWY_PLIK` prawdziwy Resend na adresy testowe Resend ze stanem „delivered” każdego e-maila, bez niego wspólną atrapę usług Factory; jeden taki przebieg na atrapie Factory robi `bash scripts/przebieg-na-atrapie.sh [plik wyniku]`), testy skryptu ścieżki na żywo `scripts/na-zywo.mjs` na atrapie Resend (`tests/repo/atrapa-resend.mjs`), bez sieci („skrypt na żywo — …”), testy skryptu sprawdzeń przejścia `scripts/przejscie-na-zywo.mjs` na atrapie Resend i na stronie z katalogu tymczasowego, bez sieci („skrypt przejścia — …”), test zbudowanego `out/` bez adresu `api.resend.com`, nazwy `RESEND_API_KEY` i adresu atrapy funkcji zapisu, bo strona jej nie woła, choć budowa dostaje jej adres („zbudowana strona — …”), i „krok 16” (kod strony i konfiguracja budowy jak w `5e4dcac`, poza plikami zmian lista-oczekujacych, przebudowa-strony i instalacja-przez-agenta wymienionymi w teście z nazwy). Polecenie nie potrzebuje Dockera ani innych usług lokalnych i kończy się kodem różnym od 0, gdy cokolwiek nie przejdzie.

Last passing run (2026-11-19):

```
  ✓  19 [repo] › tests/repo/na-zywo.spec.ts:218:1 › skrypt na żywo — brak linii klucza Resend w ## Dostępy daje nie przeszło (50ms)
  ✓  20 [repo] › tests/repo/zakres-przejecia.spec.ts:53:1 › krok 16 — kod strony i konfiguracja budowy jak w 5e4dcac (12ms)
  ✓  21 [repo] › tests/repo/zbudowana-strona.spec.ts:20:1 › zbudowana strona — bez adresu Resend i nazwy klucza (4ms)
  21 passed (1.1s)
1:07AM INF no leaks found
```

## Testy w CI

`npm run test:e2e`

Testy kroków 1–14 scenariusza z `tests/e2e/` w Chromium, na stronie zbudowanej bez prefiksu adresu z adresem atrapy funkcji zapisu `NEXT_PUBLIC_WAITLIST_URL=https://zapis.atrapa.invalid/`, tak jak publikacja (strona funkcji zapisu nie woła, a krok 11 łapie każde żądanie poza adres strony), i podanej pod adresem głównym `/` przez `scripts/serwer-statyczny.mjs`, w projektach `telefon-360` (360 px) i `komputer-1280` (1280 px). Lokalnie biegną w obrazie `mcr.microsoft.com/playwright:v<wersja @playwright/test>-noble` przez Docker bez roota (skrypt sam uruchamia Dockera, gdy jest wyłączony), w kontenerze `<folder repo>-e2e` z `--network none`; w CI (zmienna `CI`) wprost, po `npx playwright install --with-deps chromium`; w kontenerze projektu Factory (bramka przed scaleniem: bez Dockera, z przeglądarkami w `PLAYWRIGHT_BROWSERS_PATH`) wprost, bez instalacji. Potem na komputerze biegnie test „krok 15” (README i `npm test` w całości). Jeden krok wybiera `npm run test:e2e -- --grep "krok 6\b"`. Polecenie z `## Verify` tych testów nie uruchamia.

## Uruchomienie lokalne

`npm run dev`

- dane testowe: context/foundation/dane-testowe.json · zmienna: DANE_TESTOWE

Serwer deweloperski Next słucha tylko na `127.0.0.1`, na porcie ze zmiennej `PORT` (domyślnie 3000), np. `PORT=3001 npm run dev`. `next dev` przepisuje `next-env.d.ts`, więc po zatrzymaniu serwera przywróć plik: `git checkout -- next-env.d.ts`.

## Sprawdzenie na żywo

- zapis-na-liste: `node scripts/na-zywo.mjs`

Skrypt wysyła do Resend jedno żądanie diagnostyczne bez nagłówka `User-Agent` (jak funkcja w Workers przed poprawką), uruchamia funkcję zapisu z `worker/index.ts` na `127.0.0.1:$PORT` z kluczem Resend i adresem właściciela z plików z `## Dostępy`, zapisuje się adresem właściciela, sprawdza w Resend kontakt i stan e-maila i zapisuje wynik w pliku `$NA_ZYWO_WYNIK`; uruchamia go tylko skrypt autopilota, nigdy kroki agenta ani testy.

- teksty-sekcji: `node scripts/strona-na-zywo.mjs`
- teksty-porownania: `node scripts/strona-na-zywo.mjs`
- coming-soon: `node scripts/strona-na-zywo.mjs`
- faq-strony: `node scripts/strona-na-zywo.mjs`
- przycisk-instalacji: `node scripts/strona-na-zywo.mjs`
- setup-md: `node scripts/strona-na-zywo.mjs`

Skrypt `scripts/strona-na-zywo.mjs` bierze nazwę sprawdzenia z `$NA_ZYWO_SCIEZKA` i czyta zwykły HTML strony, bez przeglądarki i bez plików z `## Dostępy`; `setup-md` czyta też `/setup.md` spod adresu strony i porównuje go z `public/setup.md` z katalogu roboczego. Przed publikacją (`przed-publikacja`, też `galaz-glowna`) instaluje zależności (`npm ci`), gdy ich nie ma, buduje stronę bez prefiksu adresu (bez `NEXT_PUBLIC_BASE_PATH` i bez adresu funkcji zapisu), podaje `out/` przez `scripts/serwer-statyczny.mjs` na `127.0.0.1:$PORT`, czyta `$NA_ZYWO_ADRES/` i zatrzymuje serwer. Po publikacji (`po-publikacji`) niczego nie instaluje ani nie uruchamia: czyta `$NA_ZYWO_ADRES` z parametrem omijającym pamięć podręczną co 15 s, aż strona ma wszystkie teksty sprawdzenia, najwyżej 15 minut. Wynik z pustą listą usług zapisuje w pliku `$NA_ZYWO_WYNIK`; uruchamia go tylko skrypt autopilota, nigdy kroki agenta ani testy.

- przejscie-bezpieczenstwo: `node scripts/przejscie-na-zywo.mjs`
- przejscie-odlozone: `node scripts/przejscie-na-zywo.mjs`

Skrypt `scripts/przejscie-na-zywo.mjs` bierze nazwę sprawdzenia z `$NA_ZYWO_SCIEZKA`. `przejscie-bezpieczenstwo` czyta wartości trzech plików z `## Dostępy` i trzyma je tylko w pamięci, nigdy ich nie wypisuje; czyta `/` i `/setup.md` (200), ścieżki plików prywatnych repo (`/CLAUDE.md`, `/.env`, `/.git/config`, `/worker/index.ts`, `/context/foundation/start.md`, każda bez 200 i bez treści pliku) i `GET https://api.resend.com/contacts` bez klucza (401 albo 403), a żadna odpowiedź nie może mieć żadnej z tych wartości; dowód mówi tylko, w której odpowiedzi i który rodzaj sekretu. Przed publikacją (`przed-publikacja`, też `galaz-glowna`) buduje i podaje stronę tak jak `scripts/strona-na-zywo.mjs`; po publikacji (`po-publikacji`) niczego nie instaluje ani nie uruchamia: czyta `$NA_ZYWO_ADRES` z parametrem omijającym pamięć podręczną co 15 s, aż `/setup.md` odpowie 200, najwyżej 15 minut, a sekret w odpowiedzi albo plik prywatny z 200 kończy sprawdzenie od razu. `przejscie-odlozone` czyta `context/foundation/limitations.md` z katalogu roboczego, bez sieci, i nie przechodzi, gdy obowiązujący wpis (pierwszy `- Status:` nie zaczyna się od „nieaktualne”) ma `- Termin: przed produkcją`. Wynik zapisuje w pliku `$NA_ZYWO_WYNIK`; uruchamia go tylko skrypt autopilota, nigdy kroki agenta ani testy.

## Dostępy

Ścieżki do plików z sekretami, poza repo. Kroki i sesja nie czytają tych plików i nie wypisują ich treści. Czyta je tylko polecenie z `## Uruchomienie lokalne`, polecenie ścieżki z `## Sprawdzenie na żywo`, które uruchamia tylko skrypt autopilota, krok autopilota `przygotowanie-wdrozenia`, który podaje wartość na wejście polecenia z `## Wdrożenie` i jej nie wypisuje, i program sprawdzenia klucza Factory, który wysyła klucz tylko na host z pola `host:` i ukrywa go w wyniku. Testy: `tryb_testowy` przepisu albo atrapa z zapisu.

- klucz API Resend: /home/factory/.secrets/www-maestro/resend-api-key · host: api.resend.com
- klucz testowy Resend: /home/factory/.secrets/www-maestro/resend-api-key-test
- token API Cloudflare: /home/factory/.secrets/www-maestro/cloudflare-api-token
- adres e-mail właściciela: /home/factory/.secrets/www-maestro/owner-email

## Wdrożenie

Pisze sesja główna przed autopilotem, razem ze zgodą człowieka w ## Zgody zmiany. Autopilot czyta te pola i uruchamia ich polecenia (kroki przygotowanie-wdrozenia i wynik-wdrozenia). Zmiana tej sekcji wymaga nowej zgody człowieka; krok agenta jej nie zmienia.

- workflow: pages.yml
- krok wdrożenia: Deploy to GitHub Pages
- narzędzia z sekretami: cloudflare/wrangler-action
- sekret: `gh secret set CLOUDFLARE_API_TOKEN` < token API Cloudflare
- sekret: `gh secret set RESEND_API_KEY` < klucz API Resend
- sekret: `gh secret set OWNER_EMAIL` < adres e-mail właściciela
- cofnięcie: brak
- kopia: brak
- przywrócenie: brak
- przeniesienie: brak
- porównanie: brak
- adres: https://runmaestro.si/
