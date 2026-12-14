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

Prompts à coller dans ton outil de génération d'images, chacun avec son résumé au-dessus.
Joins tes photos de référence dans l'outil lui-même, pour les visages de Doudou et de Pipoune : elles restent en dehors du repo, seule l'image générée y entre, sous le nom indiqué.
Garde la même conversation, ou la même image de style, pour toute la série : Doudou doit rester le même d'une image à l'autre.

### Style commun

À coller au début de chaque prompt.

```text
Style : illustration de livre d'images, chaleureuse, peinture douce, formes rondes et tendres, ambiance cosy et drôle, pas réaliste.
Ambiance de nuit de Noël : environnement bleu nuit profond (#0F1B33) et bleu marine (#18294A), lumière dorée et chaude du feu et des guirlandes (#E3B04B), neige et étoiles en bleu pâle (#7FB7E6) et crème (#F5F1E6).
Touches de Noël en rouge (#B3262E), or (#E3B04B) et vert sapin (#2F6B3F) : cadeaux, rubans, boules, houx.
Les personnages sont des versions dessin animé stylisées des personnes des photos de référence, visages sympathiques, pas de photoréalisme.
Aucun texte, aucune lettre, aucun filigrane. Format carré, 1024 × 1024.
```

### Père Noël Doudou, coincé dans la cheminée

Une image par état du Déroulé de `docs/scenario.md`, toujours le même cadrage : la cheminée vue en coupe, de face, pour que la série s'enchaîne comme une animation.
Chaque image se compose de trois blocs collés à la suite : le style commun, la base de Doudou ci-dessous, puis le bloc de l'état voulu, qui donne sa position dans le conduit.
Base commune de Doudou, à coller après le style commun :

```text
Personnage : « Père Noël Doudou », un homme dodu et jovial déguisé en Père Noël (costume rouge bordé de fourrure blanche, ceinture noire à boucle dorée, bottes noires, bonnet de Père Noël), d'après l'homme de la photo de référence, un peu rond d'avoir mangé trop de raclette.
Situation : Doudou est descendu par le conduit de la cheminée et il y est resté coincé, son ventre rond bloqué entre les briques ; il ne tient pas debout dans l'âtre, il est suspendu dans le conduit, sauf si le bloc d'état dit qu'il en est tombé.
Décor : une cheminée de salon douillet vue en coupe, de face, le conduit en briques ouvert pour qu'on voie l'intérieur, l'âtre en bas.
Fond : transparent, seulement la cheminée et le personnage.
```

Résumé : état initial, Doudou coincé en haut du conduit, couvert de suie, on ne voit que ses bottes qui pendent et un nuage de suie.

```text
Doudou est coincé tout en haut du conduit, complètement bloqué : son visage est caché dans un gros nuage de suie noire, les deux bras plaqués contre les briques, son ventre rond bouche le conduit, seules ses bottes pendent en dessous. Des bouffées de suie, une ambiance de « mmmpf » étouffé.
Fichier : design/assets/doudou-0.png
```

Résumé : étape 1 réussie, la suie est dégagée, on voit enfin son visage, il parle.

```text
Même position, toujours coincé en haut du conduit, mais la suie a quitté son visage : il parle, un peu gêné, sourire penaud, joues tachées de suie. Les bras toujours plaqués, le ventre bloque toujours, les bottes pendent.
Fichier : design/assets/doudou-1.png
```

Résumé : étape 2 réussie, le bras droit est libre, il fait coucou.

```text
Même position, toujours coincé dans le conduit, visage dégagé, son bras droit est maintenant libre et fait joyeusement coucou. Le bras gauche toujours plaqué contre les briques, le ventre bloque toujours, les bottes pendent.
Fichier : design/assets/doudou-2.png
```

Résumé : étape 3 réussie, le bras gauche est libre aussi et serre le sac de cadeaux.

```text
Même position, toujours coincé dans le conduit, les deux bras sont maintenant libres ; sa main gauche tient fièrement un sac de cadeaux rouge noué d'un ruban doré, à l'abri de la suie. Son ventre rond bouche toujours le conduit, les bottes pendent.
Fichier : design/assets/doudou-3.png
```

Résumé : étape 4 réussie, le ventre est passé, Doudou a glissé d'un grand cran et ses bottes touchent presque l'âtre.

```text
Doudou a glissé d'un grand cran dans le conduit, son ventre est enfin passé, air soulagé, les deux bras libres, il tient le sac de cadeaux. Seules ses bottes restent accrochées au dernier coude, juste au-dessus de l'âtre. Quelques pommes de terre et un morceau de fromage à raclette tombent avec la suie.
Fichier : design/assets/doudou-4.png
```

Résumé : étape 5 réussie (ou étape 4 si le jeu n'a que 4 énigmes), Doudou est tombé dans l'âtre, couvert de suie mais libre et ravi, son cadeau à la main.

```text
Doudou est tombé du conduit et s'est retrouvé assis dans l'âtre, couvert de suie mais libre et rayonnant, le bonnet de travers, il tend un petit cadeau emballé dans du papier rouge avec un nœud doré, le sac de cadeaux à côté de lui. Une douce lueur dorée du feu autour de lui.
Fichier : design/assets/doudou-5.png
```

### Pipoune

Résumé : portrait de Pipoune, futée et amusée, dans le même style.

```text
Personnage : « Pipoune », la femme de la photo de référence, en portrait stylisé de livre d'images : futée, amusée, sourire chaleureux, pull de Noël douillet vert sapin (#2F6B3F) à motifs rouges et or. Tête et épaules, légèrement de trois quarts, comme si elle regardait la cheminée.
Fond : transparent.
Fichier : design/assets/pipoune.png
```

### Mimoune

Résumé : Mimoune, la chatte noire, assise, l'air de savoir des choses, pas impressionnée par Doudou.

```text
Personnage : « Mimoune », une chatte noire au pelage lisse et aux yeux jaune doré brillants, assise bien droite, la queue enroulée autour des pattes, un regard entendu, un peu blasé, une petite trace de suie sur le nez, un petit ruban rouge avec un grelot doré autour du cou. En pied, de face.
Fond : transparent.
Fichier : design/assets/mimoune.png
```

### Le salon

Résumé : le salon douillet la nuit de Noël, sans personnage : la cheminée au centre, le sapin à côté, la neige derrière la fenêtre.

```text
Scène : un salon douillet la nuit de Noël, sans personnage. La cheminée au centre avec un feu doux et deux chaussettes, un sapin décoré à côté (vert sapin, boules rouges et or, guirlandes lumineuses chaudes, une étoile dorée au sommet), des cadeaux emballés sous le sapin en rouge, or et vert, une fenêtre où l'on voit tomber la neige et un ciel bleu nuit étoilé. Laisser un espace calme dans le haut de l'image pour le texte de l'interface.
Fichier : design/assets/living-room.webp (exporter l'image générée en WebP)
```
