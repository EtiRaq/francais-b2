# Français B2

Application web de révision du français (niveau B2) : une série d'exercices et une dictée corrigée par jour, pendant 30 jours, puis le cycle recommence.

- `dictees.js` : les 30 dictées et leurs points à retenir. Sons dans `audio/dNN-P.mp3` (dictée NN, phrase P).
- `exercices.js` : 240 exercices.
- `correction.js` : comparaison mot à mot de la dictée.
- Site statique, sans installation ni serveur. Les progrès sont enregistrés sur le téléphone.

Voix : modèle Piper `fr_FR-siwis-medium`, entraîné sur le corpus SIWIS (https://datashare.is.ed.ac.uk/handle/10283/2353), licence CC BY 4.0.
