---
change_id: setup-aktualizacja-zawsze
title: setup.md uruchamia instalator także przy najnowszej wersji
status: archived
created: 2026-12-03
updated: 2026-12-03
archived_at: 2026-12-03T09:31:45Z
---

## Notes

**Problem.** Instrukcja dla agenta pod https://runmaestro.si/setup.md mówi przy serwerze z maestro tylko „Maestro is on the server → this is an update”. W przebiegu B pozycji laboratorium S-90 (3.12.2026) Claude, który drugi raz dostał prompt na serwerze z najnowszą wersją, uznał, że aktualizacja nie jest potrzebna, i nie uruchomił instalatora, dopóki człowiek go o to nie poprosił. Laboratorium poprawiło szkic instrukcji (commit 13c9c9b6 na gałęzi `instalacja-przez-agenta`), a strona podaje jeszcze starą treść.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Drugi prompt na serwerze z najnowszą wersją nie uruchamia instalatora | `public/setup.md` nie mówi, co zrobić, gdy wersja jest ta sama | ocena Maestro przebiegu B: „v1.0.24 … That's the newest release, so it doesn't need an update” (B linia 112); Luke: „Tak, publikuj poprawkę setup.md na runmaestro.si.” | krok 14 · C1 · C2 |
| Strona podaje inną instrukcję niż szkic laboratorium | szkic zmienił się po publikacji S-06 | `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md` różni się od `public/setup.md` jedną linią | krok 14 · C1 |

**Oczekiwany efekt.**
- `public/setup.md` jest bajt w bajt równy plikowi `context/changes/instalacja-przez-agenta/setup.md` z gałęzi `instalacja-przez-agenta` laboratorium (commit 13c9c9b6) i ma zdanie „Run the installer even when the server already has the newest release”.
- Po publikacji https://runmaestro.si/setup.md podaje tę treść.
- Reszta strony bez zmian.

**Scenariusz człowieka.**
14. Odwiedzający (albo jego Claude) otwiera https://runmaestro.si/setup.md i dostaje instrukcję, która przy serwerze z maestro każe uruchomić instalator także przy najnowszej wersji; strona pod adresem głównym otwiera się dalej z fontami, ikoną i stylami.
   - Sprawdzenie: setup-md · stan końcowy: opublikowana strona podaje pod `/setup.md` treść równą `public/setup.md` z commitu, a jej HTML odwołuje się do stylów i skryptów spod `/_next/`, bez prefiksu `/www-maestro` · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Osoby, które drugi raz wklejają prompt instalacji ze strony na serwerze z maestro, i ich Claude; Luke jako właściciel strony.

**Ograniczenia.**
- Treść `public/setup.md` tylko dosłownie z pliku laboratorium; strona jej nie redaguje.
- Zmiana czeka w wersji próbnej; publikacja po „tak” Luke'a z 2026-12-03.

**Czego nie robimy.**
- Nie zmieniamy kodu strony, tekstów, przycisku, sprawdzeń na żywo ani workflow publikacji.
- Nie zmieniamy instalatora ani szkicu laboratorium. Czego nie będzie: strona nie sprawdza, czy agent naprawdę uruchamia instalator; to sprawdza powtórka przebiegu B pozycji laboratorium S-90.

**Decyzje z góry.**
- `public/setup.md` dosłownie z pliku laboratorium z gałęzi `instalacja-przez-agenta` (commit 13c9c9b6); publikacja na runmaestro.si. Źródło: człowiek — Luke 2026-12-03: „Tak, publikuj (Recommended)” („Tak, publikuj poprawkę setup.md na runmaestro.si.”).

**Kryteria akceptacji.**

- **C1.** `public/setup.md` jest bajt w bajt równy wynikowi `git -C /home/factory/fabryka show 13c9c9b6:context/changes/instalacja-przez-agenta/setup.md`.
  - Sprawdzenie: polecenie `git -C /home/factory/fabryka show 13c9c9b6:context/changes/instalacja-przez-agenta/setup.md | cmp - public/setup.md`
- **C2.** Test bez przeglądarki w `tests/repo/` sprawdza, że `public/setup.md` ma zdanie „Run the installer even when the server already has the newest release”, i jest w poleceniu `npm run verify`.
  - Sprawdzenie: polecenie `npm run verify`
- **C3.** Test kroku 14 przechodzi: zbudowana strona podaje `/setup.md` równy `public/setup.md`.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 14"`
- **C4.** Polecenie z `## Verify` przechodzi (także „krok 16”), a zmiana dotyka tylko `public/setup.md`, testu z C2 i plików folderu zmiany.
  - Sprawdzenie: polecenie `npm ci && npm run verify && npm run test:e2e && python3 ~/.claude/skills/impl-review/scripts/validate_change.py setup-aktualizacja-zawsze --rules 6`

**Ryzyko.** Niskie. Wersja próbna: obcy zobaczą nową treść dopiero po przejściu na produkcję, na które Luke dał „tak” 2026-12-03; zmiana kopiuje jeden plik tekstowy pokryty testem, bez danych, logowania, usług z zewnątrz i publicznego API, a przejście na produkcję sprawdzi go tym samym sprawdzeniem `setup-md`.

**Zgodność z piramidą.**
- Po co: pozycja roadmapy S-08 — osoba, która drugi raz wkleja prompt instalacji, dostaje aktualizację i naprawę maestro jednym promptem; problem właściciela: agent przy najnowszej wersji nic nie robi.
- Zakłady: trzyma FR-026 (`/setup.md` równy plikowi laboratorium); nie zmienia FR-025, FR-027 ani Non-Goals PRD.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) skopiować plik bez testu zdania — przy następnej kopii stara treść mogłaby wrócić niezauważona.
- Najbliżej konfliktu: pola Zakres i Risk pozycji S-08 w roadmapie — Zakres ma test zdania w `tests/repo/`, a Ryzyko mówi wprost, kiedy obcy zobaczą nową treść. Dalej Non-Goals PRD „zmiana sposobu publikacji” — nie dotyczy, bo zmiana publikuje tak jak S-06 i S-07.

- Niezależny przegląd: 2 konflikty; poprawione: pole Zakres S-08 w roadmapie dostało test zdania w `tests/repo/` i poprawny opis kroku 14 (porównuje z `public/setup.md`); Ryzyko nie mówi już, że nikt nie widzi zmiany, tylko kiedy zobaczą ją obcy; notki „bez tego”: usunięty test równości z laboratorium (sprawdza ją raz `cmp` z C1, przypiętym do commitu 13c9c9b6 zamiast czubka gałęzi) i warunek o `/_next/` w sprawdzeniu kroku 14; do decyzji: nic

**Uwagi ze szkicu.**

Blok pozycji z `context/foundation/roadmap.md` (S-08), dosłownie:

> ### S-08: setup.md uruchamia instalator także przy najnowszej wersji
>
> - **Outcome:** pod https://runmaestro.si/setup.md leży instrukcja równa szkicowi laboratorium z nową linią: na serwerze z maestro agent uruchamia instalator także wtedy, gdy serwer ma najnowsze wydanie, bo instalator aktualizuje i naprawia maestro. Reszta strony bez zmian.
> - **Change ID:** setup-aktualizacja-zawsze
> - **Prośba człowieka:** poprawka setup.md na runmaestro.si po przebiegu B pozycji laboratorium S-90 (agent przy tej samej wersji nie uruchomił instalatora): `public/setup.md` dosłownie z `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md` (commit 13c9c9b6), publikacja na runmaestro.si. Zgoda człowieka 2026-12-03 na publikację: „Tak, publikuj (Recommended)” („Tak, publikuj poprawkę setup.md na runmaestro.si.”).
> - **PRD refs:** FR-026
> - **Prerequisites:** S-06 · **Potrzebuje:** nic · **Na żywo:** setup-md

Źródło: prośba człowieka przez Maestro 2026-12-03, roadmapa S-08 na `proba`, gałąź `setup-aktualizacja-zawsze`.

## Pytania do człowieka
- rodzaj: eskalacja · krok: intent · pytanie: akceptacja opisu zmiany setup-aktualizacja-zawsze: Nie zbuduję: nic z prośby nie zostaje pominięte; kodu strony, przycisku, tekstów i instalatora zmiana nie rusza. Rekomendacja: zaakceptować i budować. To najmniejsza wersja, która domyka problem z przebiegu B (I14). Maestro: opis zgadza się z Twoim „Tak, publikuj”, nic ponad to. Pytanie: Akceptujesz ten opis zmiany strony (S-08 setup-aktualizacja-zawsze)? Opis gotowej odpowiedzi: Akceptuję opis zmiany setup-aktualizacja-zawsze, budowa, potem publikacja (zgoda już jest), potem powtórka B przez Maestro. (odpowiedź człowieka: „Akceptuję i buduj (Recommended)”) · rekomendacja: akceptacja · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (akceptacja opisu „Co zbuduję” zmiany)
- rodzaj: eskalacja · krok: intent · pytanie: Publikujemy poprawkę setup.md na runmaestro.si? Opis gotowej odpowiedzi: Tak, publikuj poprawkę setup.md na runmaestro.si. (odpowiedź człowieka: „Tak, publikuj (Recommended)”) · rekomendacja: publikujemy · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 13 pytaj mnie (publikacja)
- rodzaj: eskalacja · krok: intent · pytanie: akceptacja opisu zmiany setup-aktualizacja-zawsze: Opis: Opis zmiany setup.md różni się jednym zdaniem od tego, który zaakceptowałeś. Po publikacji Factory sprawdzi nie tylko, że runmaestro.si/setup.md ma nową treść, ale też że strona dalej ładuje style i skrypty z właściwego adresu. To samo sprawdzenie działa od zmiany strony z 2 grudnia. Zyskujesz to, że publikacja nie popsuje wyglądu strony bez wiedzy Factory. Ryzyka nie widzę: niczego więcej nie budujemy i nic nie kosztuje. Rekomendacja: zaakceptuj poprawiony opis. (Maestro: to formalność Factory — sesja sama skróciła obietnicę po starcie i autopilot stanął; treść zmiany się nie zmienia.) Pytanie: Akceptujesz opis z tym poprawionym sprawdzeniem? Opis gotowej odpowiedzi: Akceptuję opis zmiany setup-aktualizacja-zawsze z poprawionym sprawdzeniem kroku 14. (odpowiedź człowieka: „Akceptuję (Recommended)”) · rekomendacja: akceptacja · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (akceptacja opisu „Co zbuduję” zmiany)

## Zatrzymania autopilota

- czas: 2026-12-03 09:16 · krok: start · powód: polecenie python3 /home/factory/fabryka/skills/intent/scripts/check_intent.py context/changes/setup-aktualizacja-zawsze/change.md; git symbolic-ref --short -q HEAD; git rev-parse --verify -q refs/heads/main; test ! -e context/changes/setup-aktualizacja-zawsze/research.md zakończyło się kodem 1: / W… · zrobiono: — · skutek: —
- czas: 2026-12-03 09:17 · krok: start · powód: polecenie python3 /home/factory/fabryka/skills/intent/scripts/check_intent.py context/changes/setup-aktualizacja-zawsze/change.md; git symbolic-ref --short -q HEAD; git rev-parse --verify -q refs/heads/main; test ! -e context/changes/setup-aktualizacja-zawsze/research.md zakończyło się kodem 1: / W… · zrobiono: — · skutek: —
- czas: 2026-12-03 09:27 · krok: przygotowanie-wdrozenia · powód: sprawdzenie na żywo nie przeszło (commit a8fae7c): krok 14 (sprawdzenie setup-md): pole stan_koncowy to 'opublikowana strona podaje pod `/setup.md` treść równą `public/setup.md` z commitu, a jej HTML odwołuje się do stylów i skryptów spod `/_next/`, bez prefiksu `/www-maestro`', a stan końcowy z ob… · zrobiono: — · skutek: —
- czas: 2026-12-03 09:27 · krok: przygotowanie-wdrozenia · powód: obietnice kroków scenariusza: change.md zmiany na commicie 31380db ma inne obietnice niż zapis z kroku start (kroki 14), a autopilot sprawdza tylko obietnice, które przeszły start; przywróć w change.md na gałęzi setup-aktualizacja-zawsze podpunkty Sprawdzenie i Wyjątek z zapisu startu i zacommituj,… · zrobiono: — · skutek: —

## Decyzje triage

### context/changes/setup-aktualizacja-zawsze/reviews/impl-review.md
- F1 — Opis testów bez przeglądarki w README nie wymienia nowego testu zdania (OBSERVATION, README.md:41): AUTO-SKIP (styl): Uwaga dotyczy tylko opisu w README, a nie działania strony ani kryterium; dopisanie README złamałoby też C4, które ogranicza zmianę do `public/setup.md`, testu z C2 i plików folderu zmiany.
