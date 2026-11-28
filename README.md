# RAKE ($RAKE) · "Be the rake, not the chips."

LP-valv för graduerade Raydium LaunchLab-coins. Byggt med premium-tech (nattnat-mallen), snabbt läge.

Live: https://rake-beige.vercel.app · Repo: github.com/buzzlightyear163/rake (pushar till main deployar automatiskt på Vercel)

| | |
|---|---|
| Tema | `felt`: eget grönt tema (casinofilt, mintvit horisont). Inte BACKSTOPs isblå, inte SLABs lila |
| Typsnitt | Manrope + Geist Mono |
| Signatur | "Raken": en ljus pinne per riktig graduerad pool står på horisonten. Pärlor på filten = trades. När en trade passerar sin pools pinne klättrar en gnista upp = avgiften. Döende pool blir kall och pinnen dras ner = exit |
| Sidor | `index.html` (start), `app.html` (Board, Paper LP, IL calculator, Exit rules), `docs.html` |

## Vad som är riktigt (live, gratis data)
- **Rake board**: alla graduerade LaunchLab-pooler bland de 400 med mest avgifter (Raydium API, `launchMigratePool = true`), uppdateras varje minut. Avgifter, volym, TVL, avgiftsnivå, LP-avkastning och rake score.
- **Dumprisk**: volym mot 7-dagarstakt, pris mot dagens topp och pooldjup direkt; topp-10-andel (poolens eget valv borträknat) och dev-plånbok via Solana RPC när en pool kollas.
- **IL-kalkylator**: konstant-produkt-matte på poolens riktiga reserv och avgifter.
- **Paper LP**: 10 paper-SOL, riktiga pooler, värde och avgifter markeras live. Sparas i besökarens webbläsare.
- **Exit-regler**: körs live på paper-positionerna och på boarden.

## Vad som är larp (märkt "Next" på sajten)
- Själva valvet: riktiga insättningar, automatisk LP och automatisk exit.

## Fylls i vid launch
- `site/project.js` → `ca: ''` (CA:n syns då på startsidan och i docs).
- Valfritt: `helius: ''` i samma fil = gratis Helius-nyckel, ger antal holders och holder-trend i dumprisken.
- X-länken står som `https://x.com/RakeVault`; byt om handlen blir en annan.

## Bygga om
`python3 build.py site` bakar in CSS/JS i `site/*.html`. Vercel: Framework **Other**, Root Directory **site**, inget build-kommando. `site/api/raydium.js` är en reserv-proxy om en webbläsare inte når Raydiums API direkt.

## Grafik
`brand/`: pfp, banner (tomt nere till vänster), launch, og, favicon. Status Live, ingen CA.
