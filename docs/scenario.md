# ChristmEscape — scénario

## Pitch


C'est le soir de Noël.
Dans le salon, un grand bruit sourd, un nuage de suie… et deux bottes rouges qui pendent du conduit de la cheminée.
Le Père Noël Doudou est coincé : il a mangé beaucoup trop de raclette avant sa tournée, et son ventre ne passe plus.
Il a un cadeau pour Pipoune, mais il ne peut pas le lui donner tant qu'il est coincé là-haut.
Énigme après énigme, Pipoune, aidée de Mimoune, la chatte noire, le libère morceau par morceau, jusqu'à ce qu'il atterrisse dans l'âtre et lui offre enfin son cadeau.

## Personnages


- **Père Noël Doudou** : Benjamin en Père Noël. Gourmand, un peu de mauvaise foi (« c'était une *petite* raclette »), plein de bonne volonté, et très attaché à son cadeau. Il parle à Pipoune depuis le conduit, d'abord étouffé, puis de plus en plus clairement.
- **Pipoune** : la joueuse. Futée, patiente avec Doudou (la plupart du temps), seule capable de le sortir de là. Les textes la tutoient.
- **Mimoune** : la chatte noire de la maison. Elle se faufile partout, même dans le conduit, et c'est elle qui donne les indices à Pipoune. Elle n'est pas très impressionnée par Doudou.

## Univers et ton


- **Décor** : un salon douillet la nuit de Noël ; la cheminée au centre, le sapin à côté, la neige derrière la fenêtre.
- **Ambiance** : chaleureuse et drôle, comme une soirée à deux ; on rit de Doudou, jamais méchamment.
- **Humour** : la raclette (le fromage, les pommes de terre, « juste une dernière tranche »), la suie, le ventre qui ne passe pas, la mauvaise foi de Doudou.
- **On évite** : la peur, le chrono qui stresse, l'échec (on ne peut pas perdre, on peut seulement prendre son temps et demander un indice).

## Déroulé


Chaque énigme réussie libère une partie de Doudou ; la progression du jeu montre Doudou qui sort petit à petit de la cheminée.

| Étape | Décor | Ce qui se passe | Énigme | Ce que la réussite débloque |
| :--- | :--- | :--- | :--- | :--- |
| intro | le salon, la cheminée, deux bottes qui pendent | un bruit sourd, de la suie, Doudou appelle à l'aide d'une voix étouffée | — | le début de la mission |
| step1 | le conduit bouché de suie | Pipoune doit déboucher le conduit pour entendre ce que dit Doudou | E1 (à venir) | la voix de Doudou : il explique enfin ce qui s'est passé |
| step2 | le bras droit coincé contre la paroi | Doudou ne peut plus bouger le bras droit | E2 (à venir) | le bras droit |
| step3 | le bras gauche, avec le sac de cadeaux | le bras gauche tient le sac de cadeaux et refuse de le lâcher | E3 (à venir) | le bras gauche, et le sac en sécurité |
| step4 | le ventre plein de raclette | le ventre bloque tout le reste | E4 (à venir) | le ventre passe : Doudou descend d'un grand cran |
| step5 (facultative) | les bottes, coincées au dernier virage | un dernier blocage avant l'âtre | E5 (à venir) | les bottes : Doudou tombe dans l'âtre |
| final | l'âtre, Doudou couvert de suie mais libre | Doudou se relève et offre son cadeau à Pipoune | — | le cadeau |

## Textes


### Narration

| id | texte |
| :--- | :--- |
| `intro.title` | Doudou est coincé ! |
| `intro.text` | Un grand « boum », un nuage de suie… Deux bottes rouges pendent du conduit de la cheminée. Une voix étouffée appelle : « Pipoune ! Mmmpf… raclette… coincé… » Le Père Noël Doudou a un cadeau pour toi, mais il faut d'abord le sortir de là. Mimoune, assise devant l'âtre, a l'air de savoir des choses. |
| `step1.title` | Une voix dans la suie |
| `step1.intro` | Le conduit est plein de suie et on ne comprend rien à ce que raconte Doudou. Débouche-le pour l'entendre. |
| `step1.success` | « Ah, je t'entends ! Bon. J'ai peut-être pris une petite raclette avant de partir. Trois. Quatre, avec la dernière tranche. » |
| `step2.title` | Le bras droit |
| `step2.intro` | Doudou a le bras droit coincé contre la paroi. Il gigote, en vain. |
| `step2.success` | « Mon bras droit est libre ! Je peux enfin me gratter le nez. » |
| `step3.title` | Le bras gauche |
| `step3.intro` | Son bras gauche serre le sac de cadeaux et refuse de le lâcher. Aide-le à le dégager sans rien faire tomber. |
| `step3.success` | « Le sac est sauvé, et mon bras aussi ! Il ne reste plus que… le ventre. » |
| `step4.title` | Le ventre à raclette |
| `step4.intro` | Le ventre de Doudou bloque tout : la raclette ne passe pas. Il faut l'aider à digérer. |
| `step4.success` | « Ça passe ! Je glisse ! Je descends ! » |
| `step5.title` | Les bottes |
| `step5.intro` | Doudou est presque sorti, mais ses bottes se sont prises dans le dernier virage du conduit. Un dernier effort ! |
| `step5.success` | « Plus rien ne me retient ! Attention, j'arriiive ! » |

### Interface

| id | texte |
| :--- | :--- |
| `ui.start` | Sauver Doudou |
| `ui.submit` | Valider |
| `ui.answer-placeholder` | Ta réponse |
| `ui.hint` | Demander à Mimoune |
| `ui.hint-label` | Mimoune te souffle (indice {n}) |
| `ui.wrong` | Ce n'est pas ça… Doudou soupire dans la cheminée. Essaie encore ! |
| `ui.next` | Continuer |
| `ui.progress` | Doudou libéré : {done} sur {total} |
| `ui.resume` | Te revoilà ! Doudou t'attend toujours dans la cheminée. |
| `ui.continue` | Reprendre la mission |

### Écran final

| id | texte |
| :--- | :--- |
| `final.title` | Doudou est libre ! |
| `final.text` | Dans un dernier nuage de suie, le Père Noël Doudou atterrit dans l'âtre. Il se relève, s'époussette, et te tend un paquet pendant que Mimoune renifle sa barbe pleine de fromage : « Merci, Pipoune. Et merci Mimoune. Ça, c'est pour toi. Joyeux Noël ! » |
| `final.image-alt` | Le cadeau de Pipoune |

## Hors scénario

- Pas de chronomètre, pas de score, pas de défaite : on peut se tromper autant qu'on veut et demander des indices.
- Les énigmes, leurs solutions et leurs indices ne sont pas ici : Benjamin les fournit dans des sessions dédiées.
- Le jeu ne se rejoue pas à plusieurs et ne garde aucune donnée en dehors de la progression du navigateur.
