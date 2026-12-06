# Matplanerare

En webbapp som hjälper dig att planera middagar utifrån vad du har hemma, din budget och antal portioner. Appen föreslår recept, räknar ut vad de kostar att handla och kan dessutom bygga en inköpslista för veckan. Webbappen hostas med GitHub Pages.

**[Prova appen](https://ekolon.github.io/planeraDinMiddag/)**

## Funktioner

- **Mitt skafferi:** Ange vad du har hemma. Recepten kan därefter sorteras baserat på minst antal saknade ingredienser.
- **Ingrediensökning:** Sök på en eller flera ingredienser (`kyckling, ris`) och få bara recept som innehåller angivna ingredienser.
- **Filter:** Filtrera recept baserat på vilket typ av protein (`alla, kött, fågel, fisk`) du vill ha, din budget, antal portioner eller 'snabba recept' (under 30 min).
- **Kostnadsberäkning:** Uppskattar kostnaden av ingredienser du saknar, baserat på valt antal portioner. Notera att `dataPrice.json` ej är fullständig vilket också resulterar i inkompletta kostnader
- **Veckans mat:** Slumpar tre rätter per protein, varav en maträtt har större portioner; bygger sedan en inköpslista med summerad kostnad (notera inkomplett `dataPrice.json` även här).
- **Favoriter:** Spara dina favoritrecept med hjälp av ikonen till höger om recepten, de sparas i en egen sektion i botten av hemsidan.
- **Sparas lokalt:** Skafferi, favoriter och veckoplan ligger i webbläsarens `localStorage`. Ingen inloggning behövs.

Byggd med vanlig HTML, CSS och JavaScript.

Innehåller responsiv layout med mobile-first filosofi samt CSS grid/flexbox. 
Anpassad efter svenska tecken med `fold()` samt prismatchning med nyckelsökning i `dataPrice.json` och konvertering mellan mängdmått (dl, msk, g etc. blir kg el. liter) i `index.js`

## JSON-data

`dataRecipies.json` är en lista med recept:

```json
{
  "name": "Kycklinggryta",
  "url": "https://...",
  "servings": 4,
  "minutes": 30,
  "tags": ["fagel", "under-30"],
  "ingredients": [{ "name": "kycklingfilé", "amount": 500, "unit": "g" }]
}
```

`dataPrice.json` kopplar ingrediensnamn till pris. Priser (där de finns) är baserade på priser från lokala butiker i passande mängdmått. Ingredienser utan pris räknas som "utan pris" i summan.

## Copyright

Recepten länkar till ICA.se och tillhör ICA. Det här är ett privat hobbyprojekt och inte kopplat till ICA.
