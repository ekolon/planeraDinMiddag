# Matplanerare

En webbapp som hjälper dig att planera middagar utifrån vad du har hemma, din budget och antal portioner. Appen föreslår recept, räknar ut vad de kostar att handla och kan dessutom bygga en inköpslista för veckan. Webbappen hostas med GitHub Pages.

**[Prova appen](https://ekolon.github.io/planeraDinMiddag/)**


<img width="48%" alt="Förslagsmeny med val för exempelvis protein och budget" src="https://github.com/user-attachments/assets/27d140c4-3f61-4a94-a82e-9684c46a895d" />
<img width="48%" alt="Veckoplanerare med inköpslista" src="https://github.com/user-attachments/assets/8e6aee36-9ee2-45f6-98a4-4ddebce40bd4" />


## Funktioner

- **Mitt skafferi:** Ange vad du har hemma. Recepten kan därefter sorteras baserat på minst antal saknade ingredienser.
- **Ingrediensökning:** Sök på en eller flera ingredienser (`kyckling, ris`) och få bara recept som innehåller angivna ingredienser.
- **Filter:** Filtrera recept baserat på vilken typ av protein (`alla, kött, fågel, fisk`) du vill ha, din budget, antal portioner eller 'snabba recept' (under 30 min).
- **Kostnadsberäkning:** Uppskattar kostnaden av ingredienser du saknar, baserat på valt antal portioner.
- **Veckans mat:** Slumpar tre rätter per protein, varav en maträtt har fler (6+) portioner; bygger sedan en inköpslista med summerad kostnad.
- **Favoriter:** Spara dina favoritrecept med hjälp av ikonen till höger om recepten, de sparas i en egen sektion i botten av hemsidan.
- **Sparas lokalt:** Skafferi, favoriter och veckoplan ligger i webbläsarens `localStorage`. Ingen inloggning behövs.

## Tekniska lösningar

Byggd med vanlig HTML, CSS och JavaScript.

- Responsiv layout med CSS grid/flexbox. 
- Anpassad efter svenska tecken med `fold()`
- Prismatchning med nyckelsökning i `dataPrice.json`
- Konvertering mellan mängdmått (dl, msk, g etc. blir kg el. liter)

## Begränsningar

- `dataPrice.json` är inte fullständig, så kostnaderna är uppskattningar. Ingredienser utan pris räknas inte med i summan.

## Köra lokalt

- Kräver en lokal server, till exempel `python3 -m http.server`, eftersom recepten läses med fetch.

## JSON-data

`dataRecipies.json` är en lista med recept, gjord på skrapad data från ICAs egna hemsida (fält som ej används utelämnade):

```json
{
  "url": "https://...",
  "name": "Burgundisk köttgryta",
  "servings": 6,
  "minutes": 90,
  "ingredients": [
   {
    "amount": 1.0,
    "unit": "kg",
    "name": "grytbitar"
   },
  ...
  ],
  "tags": [
   "kott",
   "middag"
  ]
}
```

`dataPrice.json` kopplar ingrediensnamn till pris. Priser (där de finns) är baserade på priser från lokala butiker i passande mängdmått, hämtade november 2026. Ingredienser utan pris räknas som "utan pris" i summan.

```json
{
  "ankbröst": {
    "price": 260,
    "per": "kg"
  },
  "apelsin": {
    "price": 5,
    "per": "st"
  },
  "ättiksprit": {
    "price": 25,
    "per": "l"
  },
...
}
```

## Copyright

Recepten länkar till ICA.se och tillhör ICA. Det här är ett privat hobbyprojekt och inte kopplat till ICA.
