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
tools/hash-answer.mjs   l'empreinte d'une réponse, à mettre dans src/content/steps.ts : node tools/hash-answer.mjs step1 "réponse"
```

Commandes (Node 24) :

```
npm ci          installe les dépendances
npm run dev     lance le jeu en local (http://localhost:5173/christmescape/)
npm test        lance les tests (Vitest)
npm run build   construit le site dans dist/
```

Jeu privé : merci de ne pas spoiler.
