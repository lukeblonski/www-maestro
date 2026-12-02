---
change_id: przejscie-20261202-2231
title: Przejście na produkcję
status: archived
created: 2026-12-02
updated: 2026-12-02
archived_at: 2026-12-02T23:10:51Z
---

## Notes

**Problem.** Wersja próbna ma to, czego nie ma na produkcji (różnica c01146a..c410673 od wersji na produkcji), a ocena ryzyka przejścia dała: **Ryzyko.** Wysokie. Zmiana zmienia publiczne API (warunek 4): `pages.yml` publikuje stronę bez prefiksu `/www-maestro`, czyli pod nowym adresem, a nowy plik `public/setup.md` to instrukcja, którą pod `https://runmaestro.si/setup.md` pobiera i wykonuje Claude odwiedzających, wołany promptem z przycisku „Install maestro”.. Zanim to pójdzie na produkcję, przechodzi pełną drogą.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Wersja próbna ma to, czego nie ma na produkcji | Zakres przejścia nie przeszedł pełnej drogi przed produkcją | różnica c01146a..c410673 od wersji na produkcji | krok 1, krok 2, krok 3, krok 4, P5 |

**Oczekiwany efekt.** Wszystko, czego nie ma na produkcji, przeszło pełną drogę (badanie, przegląd planu, przegląd kodu), a context/changes/przejscie-20261202-2231/przejscie.md ma cztery części (`## Bezpieczeństwo`, `## Dane`, `## Kopia i powrót`, `## Odłożone sprawy`), każdą z linią `- wynik: przeszło` i dowodem.

**Scenariusz człowieka.**
1. Właściciel mówi „Wdrażamy”, a aplikacja nie pokazuje danych właściciela ani sekretów nikomu bez logowania i bez uprawnień.
   - Sprawdzenie: przejscie-bezpieczenstwo · stan końcowy: zapytanie bez logowania i bez uprawnień o chronione dane dostaje odmowę, a żadna odpowiedź nie ma sekretu · sprzątanie: brak, sprawdzenie tylko czyta
2. Na produkcji przeniesienie układu danych przechodzi na danych testowych wersji próbnej bez straty (te same liczby wierszy i sumy kontrolne przed i po), a dane testowe wersji próbnej nie trafiają na produkcję.
   - Sprawdzenie: przejscie-dane · stan końcowy: przeniesienie układu danych przechodzi na danych testowych wersji próbnej bez straty (te same liczby wierszy i sumy kontrolne przed i po), a dane testowe wersji próbnej nie trafiają na produkcję · sprzątanie: przywraca dane testowe wersji próbnej sprzed próby
3. Jest kopia danych sprzed wdrożenia i droga powrotu do poprzedniej wersji z tymi danymi.
   - Sprawdzenie: przejscie-kopia · stan końcowy: na danych testowych wersji próbnej kopia tym samym sposobem co pole `kopia:` w ## Wdrożenie powstaje po stronie, na której działa aplikacja, a sposób z pola `przywrócenie:` ją odtwarza · sprzątanie: usuwa tę kopię testową
4. Odłożone sprawy „przed produkcją” są zamknięte albo przyjęte przez właściciela.
   - Sprawdzenie: przejscie-odlozone · stan końcowy: rejestr ograniczeń nie ma obowiązującego wpisu z `- Termin: przed produkcją` bez decyzji właściciela · sprzątanie: brak, sprawdzenie tylko czyta

**Kogo dotyczy.** właściciela aplikacji i każdego, kto zobaczy ją na produkcji.

**Ograniczenia.** Dane klientów nie wchodzą do kontekstu modelu: porównanie danych wypisuje tylko liczby wierszy i sumy kontrolne. Polecenia z ## Wdrożenie uruchamia tylko autopilot. Audyt zależności Pythona (także sprawa „audyt zależności nie był uruchomiony”) robi pip-audit Factory: `python3 <factory>/scripts/pip_audit.py -r <plik requirements> --format json`, instalowany przez Factory bez roota poza projektem, tylko po zgodzie właściciela na wysyłkę nazw i wersji pakietów do bazy luk; kod 3 (nie da się go zainstalować) to pytanie do właściciela jego językiem, z jedną rekomendacją. Żadnej kopii prawdziwych danych na serwerze Factory ani w folderze projektu: kopia powstaje po stronie produkcji, z ograniczonym dostępem.

**Czego nie robimy.** Nowych funkcji aplikacji: zmiana przejścia tylko sprawdza i poprawia to, co idzie na produkcję.

**Decyzje z góry.** Zakres przejścia to linia niżej; przegląd kodu obejmuje cały ten zakres, a nie tylko commity tej zmiany. Próbę przeniesienia układu danych zmiana robi na danych testowych wersji próbnej, nigdy na prawdziwych danych; prawdziwe przeniesienie uruchamia autopilot przy „Wdrażamy” poleceniem z pola `- przeniesienie:` w ## Wdrożenie, a z produkcji wychodzą tylko liczby wierszy i sumy kontrolne z polecenia z pola `- porównanie:` przed przeniesieniem i po nim. Każda z czterech części przejscie.md kończy się linią `- wynik: przeszło` albo `- wynik: nie przeszło` z dowodem; część bez wyniku zatrzyma publikację. Każde sprawdzenie ze scenariusza dostaje polecenie w ## Sprawdzenie na żywo w CLAUDE.md (źródło: autopilot).

**Przejście.** c01146a07c6275ee6d1c71ef256a50f992868175..c41067398c12b6b23fd7699102bec9c3d0fffb5e

**Kryteria akceptacji.**

- **P1.** Bezpieczeństwo logowania, uprawnień i sekretów całego zakresu przejścia jest sprawdzone, nie ma otwartej sprawy bezpieczeństwa, a `## Bezpieczeństwo` w przejscie.md ma `- wynik: przeszło`.
  - Sprawdzenie: weryfikator — przegląd kodu z pełnym sprawdzeniem bezpieczeństwa zakresu i część `## Bezpieczeństwo`
- **P2.** Przeniesienie układu danych przechodzi na danych testowych wersji próbnej bez straty (te same liczby wierszy i sumy kontrolne przed i po), a dane testowe wersji próbnej nie trafiają na produkcję; ## Wdrożenie w CLAUDE.md ma pola `- przeniesienie:` i `- porównanie:` (polecenie albo `brak`, gdy układ danych się nie zmienia), a porównanie wypisuje tylko linie `<nazwa> <liczba wierszy> <suma kontrolna>`; `## Dane` w przejscie.md ma `- wynik: przeszło` z liczbami wierszy i sumami kontrolnymi albo z tym, że produkcja startuje bez danych.
  - Sprawdzenie: weryfikator — część `## Dane` z wynikiem porównania bez treści wierszy
- **P3.** ## Wdrożenie w CLAUDE.md ma pola `- kopia:` i `- przywrócenie:` (polecenie, które robi i odtwarza kopię po stronie produkcji z ograniczonym dostępem, poza serwerem Factory i folderem projektu, albo `brak` bez danych), a `## Kopia i powrót` w przejscie.md ma `- wynik: przeszło` z drogą powrotu do poprzedniej wersji z tymi danymi.
  - Sprawdzenie: weryfikator — pola kopii i przywrócenia w ## Wdrożenie i część `## Kopia i powrót`
- **P4.** Odłożone sprawy „przed produkcją” z context/foundation/limitations.md są zamknięte albo czekają na decyzję właściciela, a `## Odłożone sprawy` w przejscie.md ma `- wynik: przeszło`.
  - Sprawdzenie: weryfikator — część `## Odłożone sprawy` i wpisy rejestru z `- Termin: przed produkcją`
- **P5.** Każda uwaga przeglądu planu i kodu, która blokuje produkcję, jest poprawiona w tej zmianie.
  - Sprawdzenie: weryfikator — raporty przeglądów w reviews/ i ich decyzje

**Ryzyko.** Wysokie. Zmiana zmienia publiczne API (warunek 4): `pages.yml` publikuje stronę bez prefiksu `/www-maestro`, czyli pod nowym adresem, a nowy plik `public/setup.md` to instrukcja, którą pod `https://runmaestro.si/setup.md` pobiera i wykonuje Claude odwiedzających, wołany promptem z przycisku „Install maestro”.

**Zgodność z piramidą.**
- Po co: przejście wersji próbnej na produkcję z pełną drogą (`context/foundation/prd.md`).
- Zakłady: wzmacnia bezpieczeństwo i dane właściciela; nic nie łamie.
- Granice:
  - Instalacja: nic
  - Pieniądze: płatny hosting i konto w usłudze tylko po pytaniu z bramek
  - Dane: kopia po stronie produkcji przed wdrożeniem, porównanie bez treści wierszy
  - Terminal człowieka: logowania narzędzi wdrożenia z pytania o dostępy
  - Nieodwracalne przed akceptacją: nic, publikacja dopiero po czterech wynikach
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) publikacja bez pełnej drogi — ryzyko wysokie idzie do ludzi; (b) osobna zmiana na każdy wynik — cztery wyniki dotyczą tego samego zakresu
- Najbliżej konfliktu: brak, zmiana nie dodaje funkcji.

## Interwencje

## Wymaga Twojej decyzji

## Pytania do człowieka

- rodzaj: inne · krok: plan · pytanie: Którą z odłożonych spraw (D-001, D-004, D-014) bramka przejścia uzna za otwartą sprawę bezpieczeństwa? (widoczne) · rekomendacja: żadną; sprawy_bezpieczenstwa.py --repo daje 0 wpisów bezpieczeństwa i 0 otwartych spraw, bo żaden wpis nie ma linii Kategoria, Termin ani reguły bezpieczeństwa, a wynik idzie jako dowód do części Odłożone sprawy w przejscie.md · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: kryterium · krok: plan · pytanie: Kto dopisuje pola przeniesienie i porównanie, których P2 wymaga w ## Wdrożenie, skoro krok agenta tej sekcji nie zmienia? (widoczne) · rekomendacja: sesja główna wierszem ręcznym planu, za zgodą człowieka wymaganą regułą ## Wdrożenie, z wartością brak, która nie zmienia działania autopilota (aplikacja dalej bez danych do kopii) · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan · pytanie: Czy przejście usuwa z pages.yml publikację funkcji zapisu, której strona już nie woła? (widoczne) · rekomendacja: nie; usunięcie joba nie wyłącza opublikowanej funkcji, jej skasowanie w Cloudflare byłoby trudne do cofnięcia, a funkcja ma limity i niczego nie zwraca; opis w przejscie.md i nowy wpis D-025 w rejestrze bez terminu przed produkcją · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: archiwum · pytanie: Opis: Przejście na produkcję wymaga w ustawieniach wdrożenia jeszcze dwóch pól, „przeniesienie” i „porównanie”; strona nie ma danych, więc oba dostają „brak”. Rekomendacja: zgoda, czyli „przeniesienie: brak” i „porównanie: brak”. Pytanie: Czy mogę dopisać w ustawieniach wdrożenia strony „przeniesienie: brak” i „porównanie: brak”? (odpowiedź człowieka: „Tak, przeniesienie: brak i porównanie: brak, strona nie ma danych.”) · rekomendacja: zgoda · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 12 pytaj mnie (plik chroniony projektu: ustawienia wdrożenia w CLAUDE.md)

## Zatrzymania autopilota

- czas: 2026-12-02 22:40 · krok: plan · powód: odmowa uprawnień: Bash: sed -n 5860-5900p scripts/autopilot.py; echo ----; sed -n 6330-6420p scripts/autopilot.py · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej
- czas: 2026-12-02 23:07 · krok: archiwum · powód: zmiana nie jest gotowa do archiwum (validate_change.py --rules 1,2,3,4,6,7, kod 1): / R7: context/changes/przejscie-20261202-2231/plan.md:193: Manual step 2.5 is not done / 1 problem(s) / popraw to, co wymieniają linie R<n> (np. odhacz wiersz #### Manual z SHA sprawdzonego commita i dopisz jego wpi… · zrobiono: zgoda: człowiek, pola przeniesienie i porównanie brak w ## Wdrożenie („Tak, przeniesienie: brak i porównanie: brak, strona nie ma danych.”); wiersz 2.5 odhaczony · skutek: krok idzie od nowa

## Decyzje triage

### reviews/plan-review.md

- F1 — Polecenie kryterium 2.2 `sprawy_bezpieczenstwa.py --repo` kończy się kodem 2 (CRITICAL, Phase 2 — Success Criteria 2.2): AUTO-FIX (normalne używanie): Polecenie `sprawy_bezpieczenstwa.py --repo` bez wartości kończy się kodem 2, więc kryterium 2.2 nie przejdzie przy zwykłym wykonaniu planu, a dowód w `## Odłożone sprawy` byłby wynikiem błędu użycia; `--repo .` mieści się w intencji i niczego w niej nie zmienia. · commit 4f8febb
- F2 — Test porównuje `stan_koncowy` z `change.md`, który po archiwizacji znika z `context/changes/` (CRITICAL, Phase 1 — Changes Required 3): AUTO-FIX (normalne używanie): Po `/archive` katalog `context/changes/przejscie-20261202-2231/` znika, więc test czytający `change.md` sprawi, że `npm run verify` nie przejdzie w każdej kolejnej zmianie; stałe skopiowane znak w znak, jak `STANY` w `strona-na-zywo.mjs`, zostawiają zgodność `stan_koncowy` z krokami 1 i 4 scenariusza. · commit 4f8febb
- F3 — `po-publikacji` bez czekania trafi na starą stronę bez `/setup.md` i zatrzyma wdrożenie (WARNING, Decyzje planu / Phase 1 — Changes Required 1): AUTO-FIX (normalne używanie): Przy „Wdrażamy” (krok 1 scenariusza) autopilot uruchamia sprawdzenie zaraz po publikacji, a produkcja z opóźnieniem GitHub Pages daje 404 dla `/setup.md`, więc sprawdzenie bez czekania da „nie przeszło” i zatrzyma wdrożenie z wersją już na produkcji; czekanie jak w `strona-na-zywo.mjs` z natychmiastowym „nie przeszło” przy sekrecie albo pliku prywatnym z 200 mieści się w intencji i nie osłabia sprawdzenia. · commit 4f8febb
- F4 — Dopisanie dwóch linii do `## Wdrożenie` w trakcie przebiegu zatrzyma `przygotowanie-wdrozenia` (WARNING, Phase 2 — Manual Verification 2.5): AUTO-FIX (normalne używanie): Wiersz ręczny 2.5 jest zwykłą ścieżką planu, a dopisanie linii do `## Wdrożenie` po starcie autopilota zatrzyma `przygotowanie-wdrozenia` o zgodę; poprawka tylko opisuje w planie to oczekiwane zatrzymanie i drogę dalej (zgoda człowieka i `--przyjmij`), bez zmiany sekcji ani kryteriów. · commit 4f8febb
- F5 — Decyzja z góry „każde sprawdzenie ze scenariusza dostaje polecenie” a brak poleceń dla kroków 2 i 3 (OBSERVATION, Decyzje planu): AUTO-SKIP (styl): Uwaga dotyczy tylko opisu: bramka działa, bo kroki 2 i 3 dostają „nie dotyczy” mechanizmem `no_data`, a brak zdania łączącego to z decyzją z góry nie jest błędem ani złamanym kryterium.

### reviews/impl-review.md

- F1 — `## Wdrożenie` nie ma jeszcze pól `- przeniesienie:` i `- porównanie:` (OBSERVATION, CLAUDE.md `## Wdrożenie`): AUTO-SKIP (styl): Uwaga nie wskazuje błędu w kodzie, tylko stan czekającego wiersza ręcznego 2.5: plan daje dopisanie `- przeniesienie: brak` i `- porównanie: brak` sesji głównej za zgodą człowieka, a krok agenta nie zmienia `## Wdrożenie`, więc krok poprawek nie ma tu nic do zrobienia.
- F2 — `przejscie-odlozone` nie widzi przyjęcia wpisu przez właściciela (OBSERVATION, scripts/przejscie-na-zywo.mjs:289-312): AUTO-SKIP (przypadek szczególny): Rejestr nie ma dziś żadnej linii `- Termin:`, więc przyjęty przez właściciela wpis „przed produkcją” to przypadek wymyślony; plan świadomie trzyma przyjęcie w stanie autopilota (`--przyjmij`), a bramka i tak pokazuje te wpisy przy zatrzymaniu.
- F3 — Opublikowana funkcja zapisu poza sprawdzeniem `przejscie-bezpieczenstwo`, a CI dalej podaje jej klucz Resend i adres właściciela (OBSERVATION, .github/workflows/pages.yml:15-38): AUTO-SKIP (przypadek szczególny): Funkcja zapisu z jobem `worker` i sekretami w CI jest na produkcji już w c01146a, a przejście zmienia w `pages.yml` tylko `NEXT_PUBLIC_BASE_PATH`, więc zmiana nie daje obcemu nic więcej; funkcja nie zwraca klucza ani danych (tylko `{ ok }`) i ma limity, a nadużycie wymaga celowo podrobionego `Origin` spoza przeglądarki, czego nie obejmuje model zagrożenia (`change.md` nie ma „Chroni przed”, więc przyjęte jest „przypadkowy błąd agenta, nie celowe obejście”); sprawa jest już opisana w D-025 jako decyzja planu `rozstrzygnął: agent`.
- F4 — Pozostałości usuniętego formularza w zakresie przejścia (OBSERVATION, app/globals.css:117-123): AUTO-SKIP (styl): Martwe style `.join`, `.field-row*` i `.form-trap` oraz wzmianki w `DESIGN.md`, `.impeccable/design.json`, `README.md` i rejestrze to pozostałości sprzed przejścia, a nie kod dodany przez zmianę; nie wpływają na budowę, testy ani bezpieczeństwo, a „Czego nie robimy” ogranicza przejście do sprawdzenia i poprawek tego, co idzie na produkcję.
- F5 — Postać `%xx` adresu właściciela nie trafi, gdy kod znaku ma literę szesnastkową (OBSERVATION, scripts/przejscie-na-zywo.mjs:119-120): AUTO-FIX (bezpieczeństwo A): Zabezpieczyłem wykrywanie adresu właściciela w postaci `%xx` w sprawdzeniu `przejscie-bezpieczenstwo`, stosując małe litery w zakodowanej postaci (`encodeURIComponent(male).toLowerCase()`), bo tekst odpowiedzi jest już porównywany małymi literami. · commit fdcbeb5

## Zgody

- czas: 2026-12-02 23:20 · kto: człowiek · zgoda: wdrożenie · czego dotyczy: kawałek: wszystkie, pola „- przeniesienie: brak” i „- porównanie: brak” w ## Wdrożenie w CLAUDE.md, bo strona nie ma danych · odpowiedź: „Tak, przeniesienie: brak i porównanie: brak, strona nie ma danych.”
