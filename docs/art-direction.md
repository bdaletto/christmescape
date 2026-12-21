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
| `--color-primary` | `#E3B04B` | boutons principaux, ampoules allumées de la guirlande, liens, titres d'indice |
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

### Décor dessiné

Le décor (ciel, maison, salon, cheminée, sapin, neige, guirlande) est dessiné en SVG par `design/mockups/scene.js`.
Ses couleurs sont les variables `--decor-*` de `design/mockups/scene.css`, et seulement elles : aucune couleur en dur ailleurs dans les maquettes (`tools/check-mockups.mjs` le vérifie).

## Typographies

| Rôle | Famille | Graisse | Taille |
| :--- | :--- | :--- | :--- |
| Titre du jeu (`.game-title`) | Playfair Display, italique | 700 | 43 px sur mobile, 62 px à partir de 768 px (1,35 et 1,55 fois les titres) |
| Titres | Playfair Display (`--font-display`) | 700 | 32 px sur mobile, 40 px à partir de 768 px |
| Texte courant | Inter (`--font-body`) | 400, 600 pour l'emphase et les boutons | 18 px |
| Champ de saisie | Inter | 400 | 16 px, jamais moins (sinon iOS zoome sur le champ) |

Polices Google Fonts, italique comprise : `https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Inter:wght@400;600&display=swap`.
Le moteur choisira s'il les charge ainsi ou s'il les embarque.

## Formes

- **Rayon** : boutons et champs en pilule (rayon de 999 px) ; panneaux en verre à 24 px (1,5 fois `--radius`) ; cadres d'énigme à 16 px (`--radius`).
- **Verre** : les panneaux posés sur la scène ont un fond translucide flouté et un contour de 1 px en `--color-primary` à 38 % ; sur téléphone, les panneaux sont opaques (`--color-bg`, sans flou derrière) : le message d'erreur reste lisible sur la neige, et le flou n'est pas recalculé à chaque image de la scène.
- **Contours** : les champs ont un contour de 2 px en `--color-text-muted` pour rester visibles sur la surface.
- **Ombres** : douce et diffuse, `0 8px 24px rgba(0, 0, 0, 0.35)` (`--shadow`).
- **Espacements** : 4, 8, 16, 24 et 40 px (`--space-1` à `--space-5`).
- **Progression** : une guirlande de 5 ampoules en haut de l'écran, qui s'allument une à une, avec le texte « Doudou libéré : N sur 5 » ; pas de barre.

## Images

- **Libres de droits** : téléchargées par Benjamin ; chacune a sa source, sa licence et l'attribution demandée dans `design/assets/CREDITS.md`, créé par la première session qui ajoute une image.
- **Personnages** : Père Noël Doudou, Pipoune et Mimoune sont générés par IA par Benjamin, stylisés, à partir de ses photos de référence ; aucune photo réelle n'entre dans le repo.
- **Style** : illustration de livre d'images, douce et lumineuse, de nuit ; lumière chaude du feu et des guirlandes contre le bleu nuit ; neige et étoiles en bleu clair et crème ; touches de Noël en rouge, or et vert sapin.
- **Formats** : PNG à fond transparent pour les personnages, 1024 × 1024 à la génération, puis converti en WebP pour le jeu (Pillow, `quality=90, method=6, alpha_quality=100`, même taille, transparence gardée : 24,4 Mo de PNG devenus 2,55 Mo le 2026-12-21) ; aucun décor en image, il est dessiné (voir Décor dessiné).
- **Fichiers présents** (nettoyés : RGBA, 1024 px au plus sur le grand côté, sans métadonnées) :
  - `design/assets/` : `doudou-0.webp` à `doudou-5.webp`, `mimoune.webp`, `devil-assis.webp`, `devil-fuite.webp` ;
  - `design/assets/portraits/` : `doudou-etouffe`, `doudou-penaud`, `doudou-mauvaise-foi`, `doudou-ravi`, `pipoune-amusee`, `pipoune-pensive`, `pipoune-exasperee`, `pipoune-emue`, `mimoune-blasee`, `mimoune-malicieuse`, `mimoune-fiere`, `devil-sur-de-lui`, `devil-furieux` (`.webp`) ;
  - le cadeau, `design/assets/gift.png`, `gift.webp` ou `gift.jpg` (un seul ; quelles que soient ses proportions, l'écran final le montre entier, sans cadre), déposé par Benjamin à l'intégration ; tant qu'il manque, l'écran final montre un paquet dessiné.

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

### Père Noël Doudou, coincé dans le conduit

Une image par état du Déroulé de `docs/scenario.md`, toujours le même cadrage, de face, pour que la série s'enchaîne comme une animation.
L'image montre Doudou seul : la cheminée, le conduit et l'âtre sont dessinés par la scène des maquettes (`design/mockups/scene.js`), et l'image se pose dans l'emplacement carré de 308 px centré sur le conduit.
Quand une image de Doudou est posée, la scène masque ses bottes dessinées (règle pour le moteur du jeu), pour qu'elles ne doublent pas celles de l'image.
Chaque image se compose de trois blocs collés à la suite : le style commun, la base de Doudou ci-dessous, puis le bloc de l'état voulu, qui donne sa position dans le conduit.
Base commune de Doudou, à coller après le style commun :

```text
Personnage : « Père Noël Doudou », un homme dodu et jovial déguisé en Père Noël (costume rouge bordé de fourrure blanche, ceinture noire à boucle dorée, bottes rouges, bonnet de Père Noël), d'après l'homme de la photo de référence, un peu rond d'avoir mangé trop de raclette.
Situation : Doudou est resté coincé en descendant un conduit étroit, son ventre rond bloqué, les bras serrés contre le corps ; il ne tient pas debout, il est suspendu, sauf si le bloc d'état dit qu'il est tombé.
Décor : aucun. Pas de cheminée, pas de briques, pas de sol : le personnage seul, cadré de face, centré.
Fond : transparent, seulement le personnage et les objets qu'il tient.
```

Résumé : état initial, Doudou coincé en haut du conduit, le visage bien visible mais taché de suie, la bouche pleine de suie : on ne le comprend pas.

```text
Doudou est coincé tout en haut du conduit, complètement bloqué. Son visage est entièrement visible et reconnaissable, seulement taché de suie : des traces noires sur le nez, les joues et la barbe, la bouche pleine de suie, les joues gonflées, l'air de crier « mmmpf » sans qu'on le comprenne. Aucun nuage devant son visage. Les deux bras plaqués le long du corps, son ventre rond le bloque, seules ses bottes pendent en dessous. Quelques petites bouffées de suie autour de lui, jamais devant le visage.
Fichier : design/assets/doudou-0.webp
```

Résumé : étape 1 réussie, il a recraché la suie, il parle enfin.

```text
Même position, toujours coincé en haut du conduit, mais sa bouche est libérée de la suie : il parle, un peu gêné, sourire penaud, le visage encore un peu taché de suie. Les bras toujours plaqués, le ventre bloque toujours, les bottes pendent.
Fichier : design/assets/doudou-1.webp
```

Résumé : étape 2 réussie, le bras droit est libre, il fait coucou.

```text
Même position, toujours coincé dans le conduit, le visage encore un peu taché de suie, son bras droit est maintenant libre et fait joyeusement coucou. Le bras gauche toujours plaqué le long du corps, le ventre bloque toujours, les bottes pendent.
Fichier : design/assets/doudou-2.webp
```

Résumé : étape 3 réussie, le bras gauche est libre aussi et serre le sac de cadeaux.

```text
Même position, toujours coincé dans le conduit, les deux bras sont maintenant libres ; sa main gauche tient fièrement un sac de cadeaux rouge noué d'un ruban doré, à l'abri de la suie. Son ventre rond bouche toujours le conduit, les bottes pendent.
Fichier : design/assets/doudou-3.webp
```

Résumé : étape 4 réussie, le ventre est passé, Doudou a glissé d'un grand cran et ses bottes touchent presque l'âtre.

```text
Doudou a glissé d'un grand cran dans le conduit, son ventre est enfin passé, air soulagé, les deux bras libres, il tient le sac de cadeaux. Seules ses bottes restent accrochées au dernier coude, juste au-dessus de l'âtre. Quelques pommes de terre et un morceau de fromage à raclette tombent avec la suie.
Fichier : design/assets/doudou-4.webp
```

Résumé : étape 5 réussie, The Devil a perdu le duel : Doudou est tombé dans l'âtre, couvert de suie mais libre et ravi, son cadeau à la main.

```text
Doudou est tombé du conduit et s'est retrouvé assis par terre, en bas (l'âtre est dessiné par la scène), couvert de suie mais libre et rayonnant, le bonnet de travers, il tend un petit cadeau emballé dans du papier rouge avec un nœud doré, le sac de cadeaux à côté de lui. Une douce lueur dorée autour de lui.
Fichier : design/assets/doudou-5.webp
```

### Pipoune

Résumé : portrait de Pipoune, futée et amusée, dans le même style.

Sans emplacement dans le jeu : les portraits de dialogue le remplacent (decision-log du 2026-12-15 09:32).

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
Fichier : design/assets/mimoune.webp
```

### Le salon

Sans emplacement dans le jeu : décor dessiné en SVG (decision-log du 2026-12-14 20:09).

Résumé : le salon douillet la nuit de Noël, sans personnage : la cheminée au centre, le sapin à côté, la neige derrière la fenêtre.

```text
Scène : un salon douillet la nuit de Noël, sans personnage. La cheminée au centre avec un feu doux et deux chaussettes, un sapin décoré à côté (vert sapin, boules rouges et or, guirlandes lumineuses chaudes, une étoile dorée au sommet), des cadeaux emballés sous le sapin en rouge, or et vert, une fenêtre où l'on voit tomber la neige et un ciel bleu nuit étoilé. Laisser un espace calme dans le haut de l'image pour le texte de l'interface.
Fichier : design/assets/living-room.webp (exporter l'image générée en WebP)
```

### Portraits de dialogue

Les portraits des dialogues façon visual novel (decision-log du 2026-12-14 17:29) : un buste par personnage et par émotion, posé au-dessus du cadre de dialogue, celui qui parle à gauche, l'interlocuteur assombri à droite.
Les images de Doudou coincé dans le conduit restent pour la progression.
Chaque portrait se compose de quatre blocs collés à la suite : le style commun, le cadrage des portraits, la base du personnage, puis le bloc de l'émotion.
Garde la même conversation pour toutes les émotions d'un personnage : son visage et sa tenue ne doivent pas changer d'une image à l'autre.

Cadrage des portraits, à coller après le style commun :

```text
Cadrage : portrait de dialogue de visual novel, le personnage seul, en buste (de la tête à la taille), de face ou légèrement de trois quarts, centré, la tête dans le tiers haut de l'image.
Format : vertical 2:3, 1024 × 1536 ; ce format remplace le format carré du style commun.
Fond : transparent, sans décor ni ombre portée.
```

#### Doudou

Base de Doudou, à coller après le cadrage :

```text
Personnage : « Père Noël Doudou », un homme dodu et jovial déguisé en Père Noël (costume rouge bordé de fourrure blanche, ceinture noire à boucle dorée, bonnet de Père Noël), d'après l'homme de la photo de référence, un peu rond d'avoir mangé trop de raclette, le costume et la barbe tachés de suie.
```

Résumé : étouffé, au début, quand on l'entend à peine dans la suie.

```text
Émotion : étouffé, le visage bien visible mais taché de suie, sans nuage devant, la bouche pleine de suie, les joues gonflées, les yeux plissés, une main près de la bouche, l'air de crier « mmmpf ».
Fichier : design/assets/portraits/doudou-etouffe.webp
```

Résumé : penaud, quand il avoue ses raclettes.

```text
Émotion : penaud, sourire gêné, sourcils relevés, une main qui se gratte la nuque, le regard qui fuit un peu sur le côté.
Fichier : design/assets/portraits/doudou-penaud.webp
```

Résumé : de mauvaise foi, « c'était une petite raclette ».

```text
Émotion : de mauvaise foi, le menton levé, les yeux mi-clos, l'index levé comme pour expliquer quelque chose d'évident, un petit sourire en coin.
Fichier : design/assets/portraits/doudou-mauvaise-foi.webp
```

Résumé : ravi, quand une partie de lui est libérée et à la fin.

```text
Émotion : ravi, grand sourire, les yeux brillants, les deux bras ouverts, le bonnet un peu de travers.
Fichier : design/assets/portraits/doudou-ravi.webp
```

#### Pipoune

Base de Pipoune, à coller après le cadrage :

```text
Personnage : « Pipoune », la femme de la photo de référence, futée et chaleureuse, pull de Noël douillet vert sapin (#2F6B3F) à motifs rouges et or.
```

Résumé : amusée, son air habituel face à Doudou.

```text
Émotion : amusée, sourire en coin, un sourcil levé, les bras croisés, l'air de bien rire de la situation.
Fichier : design/assets/portraits/pipoune-amusee.webp
```

Résumé : pensive, quand elle cherche la solution d'une énigme.

```text
Émotion : pensive, le regard levé, une main sous le menton, les lèvres pincées, concentrée.
Fichier : design/assets/portraits/pipoune-pensive.webp
```

Résumé : exaspérée, mais tendrement, devant la mauvaise foi de Doudou.

```text
Émotion : exaspérée mais tendre, les yeux levés au ciel, un petit soupir, une main sur la hanche, un sourire qui se devine malgré tout.
Fichier : design/assets/portraits/pipoune-exasperee.webp
```

Résumé : émue, quand Doudou lui offre son cadeau.

```text
Émotion : émue, les mains jointes contre la poitrine, les yeux brillants, un grand sourire attendri.
Fichier : design/assets/portraits/pipoune-emue.webp
```

#### Mimoune

Base de Mimoune, à coller après le cadrage :

```text
Personnage : « Mimoune », une chatte noire au pelage lisse et aux yeux jaune doré brillants, un petit ruban rouge avec un grelot doré autour du cou, une petite trace de suie sur le nez ; cadrée de la tête aux pattes avant, assise.
```

Résumé : blasée, pas impressionnée par Doudou.

```text
Émotion : blasée, les yeux mi-clos, les oreilles un peu de côté, l'air de s'ennuyer poliment.
Fichier : design/assets/portraits/mimoune-blasee.webp
```

Résumé : malicieuse, quand elle souffle un indice.

```text
Émotion : malicieuse, les yeux plissés, la tête légèrement penchée, une patte levée comme pour faire signe, l'air de savoir quelque chose.
Fichier : design/assets/portraits/mimoune-malicieuse.webp
```

Résumé : fière, quand Pipoune a trouvé.

```text
Émotion : fière, le menton levé, la poitrine bombée, la queue dressée, les yeux fermés de satisfaction.
Fichier : design/assets/portraits/mimoune-fiere.webp
```

#### The Devil

Le grand méchant (voir `docs/scenario.md`, Personnages) : un homme masqué de notre invention.
Son masque est intégral : un écran noir et lisse qui couvre tout le visage, bouche comprise, où ses yeux et sa bouche s'affichent en points lumineux, comme un panneau à LED (révisé le 2026-12-18, sur la référence de Benjamin).
Ses émotions se lisent sur le masque lui-même : les yeux et la bouche lumineux changent de forme selon ce qu'il ressent, et son corps les accompagne.
Joins dans ton outil ton image de référence du masque, comme tes photos pour les visages ; elle reste hors du repo, et le masque est redessiné dans le style du livre d'images.
Garde la même conversation pour ses quatre images : son costume et son masque ne doivent pas changer.

Base de The Devil, à coller après le cadrage (portraits) ou après le style commun (images en pied) :

```text
Personnage : « The Devil », un homme mince et élégant en costume trois-pièces bleu nuit presque noir (#0F1B33), chemise noire, cravate rouge sombre (#B3262E), pochette dorée (#E3B04B), gants noirs. Son visage est entièrement caché par un masque intégral, inspiré de l'image de référence du masque : une surface noire et brillante, lisse comme un écran, qui couvre toute la tête de face, bouche comprise, sans aucun trait de visage dessiné. Ses yeux et sa bouche n'existent que comme des formes lumineuses affichées sur ce masque, faites de petits points de lumière bleu glacier (#7FB7E6, cœur presque blanc) comme un panneau à LED, avec un léger halo bleu sur le masque. Ces formes lumineuses montrent ses émotions. Le masque est redessiné dans le style du livre d'images, rond et doux. Un méchant de théâtre, plus vaniteux qu'inquiétant, jamais effrayant. Personnage inventé : aucun logo, aucun texte.
```

Résumé : sûr de lui, quand il arrive à la table du salon.

```text
Émotion : sûr de lui. Sur le masque, les yeux lumineux sont deux fentes en amande inclinées vers le centre, à demi plissées, et la bouche lumineuse est un large sourire en coin satisfait. Menton relevé, les doigts gantés joints en pointe devant la poitrine, la posture théâtrale de quelqu'un qui a déjà gagné.
Fichier : design/assets/portraits/devil-sur-de-lui.webp
```

Résumé : furieux, quand il perd le duel.

```text
Émotion : furieux et vexé. Sur le masque, les yeux lumineux sont deux triangles pointus froncés vers le bas, et la bouche lumineuse est grande ouverte en zigzag, comme un cri ; les points lumineux grésillent un peu, quelques points épars s'échappent autour. Les poings gantés levés, la cravate de travers : comique plutôt qu'effrayant.
Fichier : design/assets/portraits/devil-furieux.webp
```

Images en pied, pour le duel (`puzzles-6`) : format carré du style commun, sans le cadrage des portraits.

Résumé : assis en face de Pipoune, prêt à jouer.

```text
The Devil assis bien droit sur une chaise, vu de face, les avant-bras posés devant lui comme sur une table (la table est dessinée par le jeu). Sur le masque, les yeux lumineux en amande et un sourire lumineux sûr de lui, prêt à jouer. Fond transparent.
Fichier : design/assets/devil-assis.webp
```

Résumé : il s'enfuit après sa défaite.

```text
The Devil qui s'enfuit en courant, vu de trois quarts vers la gauche pour qu'on voie encore son masque, une main gantée posée sur le masque, l'autre levée en l'air, la cravate qui vole. Sur le masque, les yeux lumineux sont deux petites croix et la bouche lumineuse une ligne ondulée de dépit : l'air vexé et ridicule. Fond transparent.
Fichier : design/assets/devil-fuite.webp
```
