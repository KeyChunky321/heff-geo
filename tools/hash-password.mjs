#!/usr/bin/env node
// Erzeugt den Passwort-Hash für den Lehrkräfte-Bereich (Einstellung HEFF_ADMIN_PASSWORD_HASH).
//
//   node tools/hash-password.mjs
//
// Das Passwort wird nicht als Argument übergeben (sonst stünde es im Verlauf der Eingabeaufforderung),
// sondern verdeckt abgefragt. Ausgegeben wird nur der Hash. Den Hash trägst du auf dem Server als
// HEFF_ADMIN_PASSWORD_HASH ein; HEFF_ADMIN_PASSWORD bleibt dann leer.

import readline from "node:readline";
import { hashPassword } from "../server/auth.mjs";

const MIN_LENGTH = 12;

function ask(question) {

    return new Promise(resolve => {

        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });

        // Eingabe nicht anzeigen (nur im Terminal)
        if (process.stdin.isTTY) {
            rl._writeToOutput = text => { if (text.includes(question)) process.stdout.write(text); };
        }

        rl.question(question, answer => { rl.close(); if (process.stdin.isTTY) process.stdout.write("\n"); resolve(answer); });
    });
}

const first = await ask("Neues Passwort: ");

if (first.length < MIN_LENGTH) {
    console.error(`Das Passwort ist zu kurz (mindestens ${MIN_LENGTH} Zeichen). Ein Satz aus mehreren Wörtern ist gut zu merken und schwer zu erraten.`);
    process.exit(1);
}

if (process.stdin.isTTY && first !== await ask("Wiederholen: ")) {
    console.error("Die beiden Eingaben stimmen nicht überein.");
    process.exit(1);
}

console.log("\nHEFF_ADMIN_PASSWORD_HASH=" + await hashPassword(first));
console.log("\nHinweis: Den Hash in Anführungszeichen setzen (er enthält $-Zeichen), zum Beispiel in einer .env-Datei oder der Dienstdatei.");
