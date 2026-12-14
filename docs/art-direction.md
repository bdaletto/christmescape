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
