# Lees & Luister – Jumbo (Zinsfocus)

Een aparte variant van [Begripspoorten – Jumbo](../lees-en-luister-begrip-jumbo/) die **zinsfocus (leesliniaal)** gebruikt in plaats van een verspringende woord-cursor.

Het originele Jumbo-prototype blijft ongewijzigd.

## Hoe het werkt

- De volledige actieve zin licht rustig op als een doorlopende lichtblauwe leesliniaal (`.in-sent`), zodat een kind niet wordt afgeleid of afgeremd door een cursor die door spraakherkenningsvertraging achterloopt.
- Ongelezen tekst blijft goed leesbaar; gelezen zinnen worden subtiel zachter weergegeven.
- Valt het kind langer dan 7 seconden stil op dezelfde plek, dan verschijnt een zachte gele hulp-puls (`.stuck`) op het woord waar de spraakherkenning gebleven is.
- Bij een fout antwoord op een begripspoort lichten de bijbehorende Close Reading-bewijszinnen (`.clue`) zoals gebruikelijk geel op.
