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
                        node tools/probe-layout.mjs http://localhost:5173/ --done 2   (--done N : l'énigme N + 1)
tools/hash-answer.mjs   l'empreinte d'une réponse, à mettre dans src/content/steps.ts : node tools/hash-answer.mjs step1 "réponse"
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

Jeu privé : merci de ne pas spoiler.
