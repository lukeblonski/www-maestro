# Przebieg autopilota: instalacja-przez-agenta

## Koszty kroków

| Krok | Sesja | Początek | Czas (s) | Model | Wejście | Wyjście | Odczyt cache | Zapis cache | Największy kontekst | Koszt USD | Czas modelu (s) | Czas narzędzi (s) | Testy | Pełne testy | Czas testów (s) | Pierwszy kontekst | Obroty | Pomocnicy | Poziom |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| archiwum | 9412f224-8864-43fa-b69c-ac18c8a818d7 | 2026-12-02T22:22:00+00:00 | 17 | claude-opus-5-5 | 10 | 1600 | 101630 | 17088 | 26378 | 0.1891 | 15 | 1 | 0 | 0 | 0 | 20898 | 5 | 0 | low |

## Zatrzymania po archiwum

Brak.

## Pliki chronione

- commit: 222c363
- pliki: .github/workflows/pages.yml

```diff
diff --git a/.github/workflows/pages.yml b/.github/workflows/pages.yml
index 5fe42c7..223545a 100644
--- a/.github/workflows/pages.yml
+++ b/.github/workflows/pages.yml
@@ -44,7 +44,7 @@ jobs:
       contents: read
       pages: read
     env:
-      NEXT_PUBLIC_BASE_PATH: /www-maestro
+      NEXT_PUBLIC_BASE_PATH: ""
       NEXT_TELEMETRY_DISABLED: 1
       NEXT_PUBLIC_WAITLIST_URL: ${{ needs.worker.outputs.url }}
     steps:
```

## Sprawdzenie na żywo

- krok 1 (teksty-sekcji): przeszło (commit 5b87ba1)
- krok 4 (przycisk-instalacji): przeszło (commit 5b87ba1)
- krok 7 (teksty-porownania): przeszło (commit 5b87ba1)
- krok 8 (coming-soon): przeszło (commit 5b87ba1)
- krok 9 (faq-strony): przeszło (commit 5b87ba1)
- krok 10 (przycisk-instalacji): przeszło (commit 5b87ba1)
- krok 14 (setup-md): przeszło (commit 5b87ba1)

## Obietnice

- krok 1 (teksty-sekcji): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 4 (przycisk-instalacji): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 7 (teksty-porownania): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 8 (coming-soon): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 9 (faq-strony): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 10 (przycisk-instalacji): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- krok 14 (setup-md): niesprawdzone na Twojej opublikowanej aplikacji (commit 2d51580), bo zmiana czeka w wersji próbnej na „Wdrażamy”, więc nic nie zostało opublikowane; wcześniej przeszło na wersji próbnej przed publikacją (commit 5b87ba1)
- kroki kluczowe: opis produktu (context/foundation/prd.md) commita 70b8fbe nie ma kroków kluczowych, więc po publikacji sprawdzony jest tylko bieżący kawałek
Werdykt: niesprawdzone (kroki 1, 4, 7, 8, 9, 10, 14)

## Testy przed scaleniem

- CI gałęzi: brak, testy uruchomił autopilot (commit 2d51580): `(npm ci && npm run verify) && (npm run test:e2e)`

## Pełne testy

Pełne testy: 5 (kroki: 4, sesja główna: 0, bramka: 1)

## Pytania do właściciela

- zbędne pytania: 0
- niepełne pytania: 2
