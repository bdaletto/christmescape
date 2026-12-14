# ChristmEscape — direction artistique

Les variables CSS sont dans `design/tokens.css` : ce fichier explique comment s'en servir.
Les trois pistes de départ restent visibles dans `design/da-options.html`.

## Piste retenue

**B — Nuit étoilée** : ciel d'hiver, or, neige.
L'interface entière suit cette piste : fond bleu nuit, cartes un ton plus clair, texte crème, boutons or.

Retouche de Benjamin (2026-12-14) : c'est Noël, donc les illustrations (cadeaux, sapin, rubans, boules) prennent des tons rouge, or et vert par-dessus le bleu nuit.
Ces couleurs restent dans les images et les décors ; elles ne deviennent pas des couleurs d'interface.

## Palette

### Interface

| Variable | Hexadécimal | Usage |
| :--- | :--- | :--- |
| `--color-bg` | `#0F1B33` | fond de page |
| `--color-surface` | `#18294A` | cartes, champs |
| `--color-text` | `#F5F1E6` | texte courant |
| `--color-text-muted` | `#A9B4C9` | texte secondaire, libellés |
| `--color-primary` | `#E3B04B` | boutons principaux, barre de progression, liens, titres d'indice |
| `--color-primary-contrast` | `#0F1B33` | texte sur `--color-primary` |
| `--color-accent` | `#7FB7E6` | fonds, bordures, décors (neige, étoiles) ; jamais seul comme couleur de texte |
| `--color-success` | `#7BD88F` | bonne réponse |
| `--color-error` | `#FF8A80` | mauvaise réponse |

Contrastes (WCAG 2.2, critère 1.4.3, au moins 4,5:1) :

| Paire | Ratio |
| :--- | :--- |
| texte sur fond | 15,19:1 |
| texte sur surface | 12,79:1 |
| texte secondaire sur fond | 8,21:1 |
| texte sur principale | 8,64:1 |
| bonne réponse sur surface | 8,29:1 |
| mauvaise réponse sur surface | 6,32:1 |

### Illustrations de Noël

| Couleur | Hexadécimal | Usage |
| :--- | :--- | :--- |
| Rouge | `#B3262E` | cadeaux, rubans, habit du Père Noël, boules |
| Or | `#E3B04B` | étoiles, guirlandes, nœuds ; fait le lien avec les boutons |
| Vert sapin | `#2F6B3F` | sapin, houx, papier cadeau |

Ces trois couleurs servent aux images et aux décors seulement : jamais pour du texte ni des boutons (le rouge et le vert sont trop sombres sur le bleu nuit pour être lus).
Elles ne sont pas dans `design/tokens.css`.

## Typographies

| Rôle | Famille | Graisse | Taille |
| :--- | :--- | :--- | :--- |
| Titres | Playfair Display (`--font-display`) | 700 | 32 px sur mobile, 40 px à partir de 768 px |
| Texte courant | Inter (`--font-body`) | 400, 600 pour l'emphase et les boutons | 18 px |
| Champ de saisie | Inter | 400 | 16 px, jamais moins (sinon iOS zoome sur le champ) |

Polices Google Fonts : `https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;600&display=swap`.
Le moteur choisira s'il les charge ainsi ou s'il les embarque.

## Formes

- **Rayon** : 16 px sur les cartes, les champs et les boutons (`--radius`).
- **Contours** : aucun sur les cartes (`--border: none`) ; les champs ont un contour de 2 px en `--color-text-muted` pour rester visibles sur la surface.
- **Ombres** : douce et diffuse, `0 8px 24px rgba(0, 0, 0, 0.35)` (`--shadow`).
- **Espacements** : 4, 8, 16, 24 et 40 px (`--space-1` à `--space-5`).

## Images

- **Libres de droits** : téléchargées par Benjamin ; chacune a sa source, sa licence et l'attribution demandée dans `design/assets/CREDITS.md`, créé par la première session qui ajoute une image.
- **Personnages** : Père Noël Doudou, Pipoune et Mimoune sont générés par IA par Benjamin, stylisés, à partir de ses photos de référence ; aucune photo réelle n'entre dans le repo.
- **Style** : illustration de livre d'images, douce et lumineuse, de nuit ; lumière chaude du feu et des guirlandes contre le bleu nuit ; neige et étoiles en bleu clair et crème ; touches de Noël en rouge, or et vert sapin.
- **Formats** : PNG à fond transparent pour les personnages ; WebP pour les décors ; 1024 × 1024 à la génération.

## Ce qu'on évite

- La peur et le stress : pas de noir profond, pas de rouge alarme, pas de chronomètre visible.
- Le rouge et le vert des illustrations en couleur de texte ou de bouton.
- L'accent bleu clair seul comme couleur de texte.
- Les photos réelles, et les visages réalistes : les personnages restent des illustrations.
- Une police sous 16 px dans un champ, ou un texte courant sous 18 px.

## Prompts IA

Prompts à coller dans ton outil d'IA, en anglais (les générateurs y répondent mieux), chacun avec son résumé en français au-dessus.
Joins tes photos de référence dans l'outil lui-même, pour les visages de Doudou et de Pipoune : elles restent en dehors du repo, seule l'image générée y entre, sous le nom indiqué.
Garde la même conversation, ou la même image de style, pour toute la série : Doudou doit rester le même d'une image à l'autre.

### Style commun

À coller au début de chaque prompt.

```text
Style: warm storybook illustration, soft painterly shading, gentle rounded shapes, cosy and funny, not realistic.
Night-time Christmas mood: deep midnight blue (#0F1B33) and night navy (#18294A) surroundings, warm golden firelight and fairy lights (#E3B04B), snow and stars in pale blue (#7FB7E6) and cream (#F5F1E6).
Christmas touches in red (#B3262E), gold (#E3B04B) and fir green (#2F6B3F): presents, ribbons, baubles, holly.
Characters are stylised cartoon versions of the people in the reference photos, friendly faces, no photorealism.
No text, no letters, no watermark. Square format, 1024 x 1024.
```

### Père Noël Doudou, coincé dans la cheminée

Une image par état du Déroulé de `docs/scenario.md`, toujours le même cadrage : la cheminée vue en coupe, de face, pour que la série s'enchaîne comme une animation.
Base commune de Doudou, à coller après le style commun :

```text
Character: "Santa Doudou", a chubby, cheerful man dressed as Santa Claus (red suit with white fur trim, black belt with a golden buckle, black boots, Santa hat), based on the man in the reference photo, a little round from eating too much raclette cheese.
Setting: a cutaway view of a cosy living-room chimney seen from the front, the brick flue cut open so we can see inside it, the hearth at the bottom.
Background: transparent, only the chimney and the character.
```

Résumé : état initial, Doudou coincé en haut du conduit, couvert de suie, on ne voit que ses bottes qui pendent et un nuage de suie.

```text
Doudou is stuck high up inside the flue, completely wedged in: his face is hidden in a big cloud of black soot, both arms pinned against the bricks, his round belly blocking the flue, only his boots dangling below. Puffs of soot, a muffled "mmmpf" mood.
File: design/assets/doudou-0.png
```

Résumé : étape 1 réussie, la suie est dégagée, on voit enfin son visage, il parle.

```text
Same position, still stuck high in the flue, but the soot has cleared from his face: he is talking, a little embarrassed, sheepish smile, cheeks smudged with soot. Arms still pinned, belly still blocking, boots dangling.
File: design/assets/doudou-1.png
```

Résumé : étape 2 réussie, le bras droit est libre, il fait coucou.

```text
Same position, still stuck in the flue, face clear, his right arm now free and waving happily. Left arm still pinned against the bricks, belly still blocking, boots dangling.
File: design/assets/doudou-2.png
```

Résumé : étape 3 réussie, le bras gauche est libre aussi et serre le sac de cadeaux.

```text
Same position, still stuck in the flue, both arms now free; his left hand proudly holds a red sack of presents tied with a golden ribbon, safe from the soot. His round belly still blocks the flue, boots dangling.
File: design/assets/doudou-3.png
```

Résumé : étape 4 réussie, le ventre est passé, Doudou a glissé d'un grand cran et ses bottes touchent presque l'âtre.

```text
Doudou has slid a big step down the flue, his belly finally through, relieved expression, both arms free, holding the sack of presents. Only his boots are caught at the last bend just above the hearth. A few raclette potatoes and a cheese wedge falling with the soot.
File: design/assets/doudou-4.png
```

Résumé : étape 5 réussie (ou étape 4 si le jeu n'a que 4 énigmes), Doudou est tombé dans l'âtre, couvert de suie mais libre et ravi, son cadeau à la main.

```text
Doudou has tumbled out of the flue and sits in the hearth, covered in soot but free and beaming, Santa hat askew, holding out a small present wrapped in red paper with a golden bow, the sack of presents beside him. Soft golden firelight glow around him.
File: design/assets/doudou-5.png
```

### Pipoune

Résumé : portrait de Pipoune, futée et amusée, dans le même style.

```text
Character: "Pipoune", the woman in the reference photo, as a stylised storybook portrait: clever, amused, warm smile, cosy Christmas jumper in fir green (#2F6B3F) with a red and gold pattern. Head and shoulders, facing slightly to the side, as if looking at the chimney.
Background: transparent.
File: design/assets/pipoune.png
```

### Mimoune

Résumé : Mimoune, la chatte noire, assise, l'air de savoir des choses, pas impressionnée par Doudou.

```text
Character: "Mimoune", a sleek black cat with bright golden-yellow eyes, sitting upright, tail curled around her paws, a knowing, slightly unimpressed look, a tiny smudge of soot on her nose, a small red ribbon with a golden bell around her neck. Full body, facing us.
Background: transparent.
File: design/assets/mimoune.png
```

### Le salon

Résumé : le salon douillet la nuit de Noël, sans personnage : la cheminée au centre, le sapin à côté, la neige derrière la fenêtre.

```text
Scene: a cosy living room on Christmas night, no characters. The fireplace in the centre with a soft fire and two stockings, a decorated Christmas tree beside it (fir green, red and gold baubles, warm fairy lights, a golden star on top), wrapped presents under the tree in red, gold and green, a window showing falling snow and a starry midnight-blue sky. Leave calm space in the upper part for interface text.
File: design/assets/living-room.webp (export the generated image to WebP)
```
