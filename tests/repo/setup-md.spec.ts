import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

// Krok 14 (S-08): instrukcja dla agenta każe przy serwerze z maestro uruchomić instalator
// także przy najnowszej wersji, żeby przy następnej kopii z laboratorium stara treść nie wróciła.

const SETUP = resolve(__dirname, "..", "..", "public", "setup.md");
const ZDANIE = "Run the installer even when the server already has the newest release";

test("setup.md — instalator także przy najnowszej wersji", () => {
  expect(readFileSync(SETUP, "utf8"), `public/setup.md bez zdania „${ZDANIE}”`).toContain(ZDANIE);
});
