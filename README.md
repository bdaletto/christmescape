# ChristmEscape

Un mini escape game de Noël, fait maison pour Pipoune.
Le jeu en ligne : https://bdaletto.github.io/christmescape/

```
src/                    le jeu (Vite, React, TypeScript)
docs/scenario.md        le scénario et tous les textes du jeu
docs/art-direction.md   la direction artistique et les prompts des images
design/tokens.css       les variables de l'interface
design/mockups/         les maquettes validées (ouvrir index.html dans Chrome)
tools/check-mockups.mjs le contrôle des textes et des couleurs (maquettes et jeu) : node tools/check-mockups.mjs
tools/capture-flow.mjs  une capture après des clics et une saisie (Edge installé) :
                        node tools/capture-flow.mjs <url> <out.png> --size 390x844 --click "Sauver Doudou" --wait 1000
                        --reload recharge la page en gardant le stockage (la reprise) : ... --click "Valider" --reload
tools/probe-layout.mjs  la mise en page d'une énigme aux 6 tailles (5 ordinateurs, le Pixel Pro), sans défilement attendu :
                        node tools/probe-layout.mjs http://localhost:5173/christmescape/ --done 2   (--done N : l'énigme N + 1)
                        --done N --solved : l'écran « réussi » de l'étape N ; --final T (1 à 4) : le temps T de l'écran final
tools/hash-answer.mjs   l'empreinte d'une réponse, à mettre dans src/content/steps.ts : node tools/hash-answer.mjs step1 "réponse"
tools/make-sounds.mjs   refait design/sound/*.mp3 depuis leurs enregistrements (curl et ffmpeg) : node tools/make-sounds.mjs
tools/measure-fps.mjs   les images/s au CPU ralenti 4× (Edge installé), pour comparer un avant et un après :
                        node tools/measure-fps.mjs <url> 390x844 10 --click "Sauver Doudou"
                        (--pointer : la souris tourne pendant la mesure, pour la parallaxe)
```

Commandes (Node 24) :

```
npm ci          installe les dépendances
npm run dev     lance le jeu en local (http://localhost:5173/christmescape/)
npm test        lance les tests (Vitest)
npm run build   construit le site dans dist/
```

Crédits : Go bloqueur d'après Wall Go de Gary Chu (licence MIT) — https://github.com/schaoss/wall-go, code repris dans `src/puzzles/wallgo/vendor/` avec sa licence.

Sons (`design/sound/`, montés par `tools/make-sounds.mjs`) :

| Fichier | Enregistrement | Auteur | Licence |
| :--- | :--- | :--- | :--- |
| `outside.mp3` | Whistling of the Wind #2 — https://bigsoundbank.com/whistling-of-the-wind-2-s0155.html ; Bells of Santa Claus #1 — https://bigsoundbank.com/bells-of-santa-claus-s0585.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `attic.mp3` | Wind from inside #1 — https://bigsoundbank.com/wind-from-inside-1-s1714.html ; Floating Floor Squeaks — https://bigsoundbank.com/floating-floor-squeaks-s0518.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `kitchen.mp3` | Tic Tac Mechanical Alarm Clock #3 — https://bigsoundbank.com/tic-tac-mechanical-alarm-clock-3-s2656.html ; Small Broth in a Pot — https://bigsoundbank.com/small-broth-in-a-pot-s0492.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `pantry.mp3` | Drops of water #1 — https://bigsoundbank.com/drops-of-water-1-s1384.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `cellar.mp3` | Boiler at the Geofón — https://bigsoundbank.com/boiler-at-the-geofon-s2751.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `living.mp3` | Fireplace #2 — https://bigsoundbank.com/fireplace-2-s0031.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `duel.mp3` | Grandfather clock, ticking — https://bigsoundbank.com/grandfather-clock-ticking-s1567.html ; Fireplace #5 — https://bigsoundbank.com/fireplace-5-s2857.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `final.mp3` | « Jingle Bells (Calm) » — https://commons.wikimedia.org/wiki/File:Jingle_Bells_(Calm)_(Kevin_MacLeod)_(ISRC_USUAN1100188).oga | Kevin MacLeod (incompetech.com) | CC BY 3.0 — https://creativecommons.org/licenses/by/3.0/ (raccourci à 138 s, bouclé, en mono) |
| `right.mp3` | Small Bell #1 — https://bigsoundbank.com/small-bell-1-s0292.html | GlaneurDeSons (BigSoundBank) | CC0 1.0 |
| `wrong.mp3` | Ball paper #1 — https://bigsoundbank.com/ball-paper-1-s1220.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `hint.mp3` | Little Meow of a Cat #1 — https://bigsoundbank.com/little-meow-of-a-cat-s0494.html | Joseph Sardin (BigSoundBank) | CC0 1.0 |
| `note.mp3` | Great Page that Turns #1 — https://bigsoundbank.com/great-page-that-turns-1-s0362.html | DenisChardonnet (BigSoundBank) | CC0 1.0 |

CC0 1.0 : https://creativecommons.org/publicdomain/zero/1.0/ (les droits de BigSoundBank : https://bigsoundbank.com/droit.html).
« Jingle Bells (Calm) » Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 3.0 — http://creativecommons.org/licenses/by/3.0/

Jeu privé : merci de ne pas spoiler.
