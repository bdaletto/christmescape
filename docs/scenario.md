# ChristmEscape — scénario

## Pitch


C'est le soir de Noël.
Pipoune rentre au chalet : un grand « boum », un nuage de suie… et deux bottes rouges qui pendent de la cheminée du salon.
Le Père Noël Doudou est coincé, et il jure que c'est la faute de la raclette.
Mais sur la table du salon, une note signée **The Devil** dit le contraire : il a piégé la cheminée de cinq mécanismes.
Pièce après pièce, Pipoune, aidée de Mimoune, la chatte noire, déjoue ses quatre casse-têtes, et chaque mécanisme vaincu libère un morceau de Doudou.
Puis The Devil en personne vient s'asseoir en face d'elle pour le dernier défi : s'il perd, Doudou atterrit dans l'âtre et offre enfin son cadeau.

## Personnages


- **Père Noël Doudou** : Benjamin en Père Noël. Gourmand, un peu de mauvaise foi (« c'était une *petite* raclette »), plein de bonne volonté, et très attaché à son cadeau. Il parle à Pipoune depuis le conduit, d'abord étouffé, puis de plus en plus clairement. Il reste persuadé que c'est la raclette qui le coince.
- **Pipoune** : la joueuse. Futée, patiente avec Doudou (la plupart du temps), seule capable de le sortir de là. Les textes la tutoient.
- **Mimoune** : la chatte noire de la maison. Elle se faufile partout, même dans le conduit, et c'est elle qui donne les indices à Pipoune. Elle n'est pas très impressionnée par Doudou.
- **The Devil** : le grand méchant. Un homme en costume sombre, au masque intégral noir où ses yeux et sa bouche s'affichent en points lumineux, comme un panneau à LED, et changent selon son humeur. Théâtral et sûr de lui, il vouvoie Pipoune, et c'est un très mauvais perdant. Il a piégé la cheminée, laissé une note sur la table du salon, et attend Pipoune pour le dernier défi. Pour ses images, son masque suit l'image de référence de Benjamin, redessinée dans le style du jeu (voir `docs/art-direction.md`).

## Univers et ton


- **Décor** : un chalet sous la neige, la nuit de Noël. On le voit d'abord de loin, puis on s'approche et on entre ; chaque énigme se joue dans une pièce différente (le grenier, la cuisine, le cellier, la cave), et tout finit au salon, devant la cheminée et le sapin, autour de la table basse.
- **Ambiance** : chaleureuse et drôle, comme une soirée à deux ; on rit de Doudou, jamais méchamment ; The Devil est un méchant de théâtre, plus vaniteux qu'inquiétant.
- **Humour** : la raclette (le fromage, les pommes de terre, « juste une dernière tranche »), la suie, le ventre qui ne passe pas, la mauvaise foi de Doudou, la vanité de The Devil.
- **On évite** : la peur, le chrono qui stresse, l'échec (on ne peut pas perdre, on peut seulement prendre son temps et demander un indice).

## Déroulé


Chaque mécanisme vaincu libère une partie de Doudou ; la progression du jeu montre Doudou qui sort petit à petit de la cheminée.
Le jeu a toujours 5 étapes : quatre énigmes, puis le duel contre The Devil.

| Étape | Endroit | Ce qui se passe | Énigme | Ce que la réussite débloque |
| :--- | :--- | :--- | :--- | :--- |
| intro | le chalet de loin, puis la porte, puis le salon | un « boum », de la suie, deux bottes qui pendent ; Doudou appelle d'une voix étouffée ; une note de The Devil sur la table | — | le début de la mission |
| step1 | le grenier | un petit train sur un pont de bois ; son cadran de vitesse verrouille le clapet qui bouche le conduit | E1 : le pont et le train (vitesse à trouver) | la voix de Doudou : il explique enfin ce qui s'est passé |
| step2 | la cuisine | deux balances à l'écran cassé pèsent le sucre des sablés ; un cadenas attend le poids exact | E2 : les balances inexactes (poids à trouver) | le bras droit |
| step3 | le cellier | huit meules de raclette, dont une creuse qui cache la clé ; une balance à plateaux, deux pesées | E3 : le poids plume (la meule à trouver) | le bras gauche, et le sac en sécurité |
| step4 | la cave | le plan des tuyaux de la cheminée ; trois vannes à relier, une liaison passe par le toit | E4 : le dédale (la liaison à trouver) | le ventre passe : Doudou descend d'un grand cran |
| step5 | le salon, à la table basse | The Devil s'assoit en face de Pipoune et la défie | duel au Go bloqueur, mode difficile | The Devil s'enfuit en courant ; les bottes se libèrent et Doudou tombe dans l'âtre |
| final | le salon, l'âtre, Doudou couvert de suie mais libre | Doudou se relève et offre son cadeau à Pipoune | — | le cadeau |

## Textes


### Narration

| id | texte |
| :--- | :--- |
| `intro.title` | Par une froide nuit d'hiver, le Père Noël Doudou s'apprête à passer ! |
| `intro.text` | Un grand « boum » résonne dans le chalet. Dans le salon, un nuage de suie… et deux bottes rouges qui pendent de la cheminée. Une voix étouffée appelle : « Pipoune ! Mmmpf… j'suis… coincé… » Sur la table, une enveloppe noire t'attend. |
| `intro.note` | Bonsoir, Pipoune. Votre Père Noël ne descendra pas ce soir : j'ai piégé votre cheminée de cinq mécanismes infernaux qui ne s'ouvriront qu'à une condition. Résolvez mes casse-têtes… si vous le pouvez… — The Devil |
| `step1.title` | Le train du grenier |
| `step1.intro` | Au grenier, un petit train tourne sur un pont de bois. Son cadran de vitesse verrouille le clapet qui bouche le conduit de la cheminée. Donne-lui la bonne vitesse pour l'ouvrir. |
| `step1.success` | Ah, Pipoune, je t'entends ! Bon. J'ai peut-être un peu abusé de la raclette avant de partir pour ma tournée, je crois que mon bidou ne passe pas… |
| `step2.title` | Les balances de la cuisine |
| `step2.intro` | Dans la cuisine, deux balances pèsent le sucre des sablés, mais leur écran est cassé. Le cadenas du deuxième mécanisme attend le poids exact du sucre. |
| `step2.success` | Mon bras droit est libre ! Je peux enfin me gratter le nez. |
| `step3.title` | Les meules du cellier |
| `step3.intro` | Huit meules de raclette, toutes pareilles. L'une est creuse : elle cache la clé du troisième mécanisme. Tu n'as droit qu'à deux pesées. |
| `step3.success` | Le sac est sauvé, et mon bras aussi ! Il ne reste plus que… le ventre. |
| `step4.title` | Les tuyaux de la cave |
| `step4.intro` | Dans la cave, le plan des tuyaux de la cheminée. Trois vannes à relier, sans jamais repasser par le même tuyau. L'une des liaisons devra passer par le toit : laquelle ? |
| `step4.success` | Je glisse… je glisse… Aïe ! Mes bottes sont coincées : il reste un dernier verrou ! |
| `step5.title` | The Devil |
| `step5.intro` | Quand tu reviens au salon, un homme masqué est assis à la table basse. |
| `step5.devil` | Bravo, Pipoune. Vous avez réussi à libérer quatre verrous jusque-là… Mais votre dernier obstacle, c'est moi. Je vous défie à une partie de Go bloqueur. Gagnez, et votre Père Noël sera libre. |
| `devil.defeat` | C'est impossible!!! Personne ne devrait pouvoir me battre! Je reviendrai un jour, vous verrez! |
| `devil.win` | Ha ha ! Déjà fini ? Votre Père Noël va prendre racine dans ce conduit. Allez, rejouez : j'adore gagner. |
| `step5.success` | Ah, ça y est ! Plus rien ne me retient ! Attention, j'arriiive ! |

### Répliques de Pipoune

| id | texte |
| :--- | :--- |
| `step1.pipoune` | Ce n'est pas la raclette, Doudou : c'est un piège. Enfin… c'est pas *seulement* la raclette. |
| `step2.pipoune` | Gratte doucement, tu fais tomber de la suie sur le sapin. |
| `step3.pipoune` | Il a caché la clé dans une raclette. Ce méchant te connaît bien. |
| `step4.pipoune` | T'inquiète pas, Doudou, je sais comment te libérer ! À nous deux, « The Devil » ! |
| `step5.pipoune` | Atterris sur le tapis, pas sur le chat ! |
| `final.pipoune` | Tu sens la suie et le fromage… mais je t'aime. Joyeux Noël ! |

### Interface

| id | texte |
| :--- | :--- |
| `puzzle.number` | ÉNIGME {n} |
| `ui.tap-continue` | Touche pour continuer |
| `ui.start` | Sauver Doudou |
| `ui.submit` | Valider |
| `ui.answer-placeholder` | Ta réponse |
| `ui.answer-help` | Il me faut une réponse d'abord. |
| `ui.hint` | Demander à Mimoune |
| `ui.hint-label` | Mimoune te souffle (indice {n}) |
| `ui.hint-again` | Relire les indices |
| `ui.hint-last` | Relire |
| `ui.hint-last-label` | Relire le dernier indice |
| `ui.hint-none` | Mimoune n'a plus rien à te souffler. |
| `ui.rescue-open` | J'ai un code |
| `ui.rescue-placeholder` | Code de secours |
| `ui.wrong` | Ce n'est pas ça… Doudou soupire dans la cheminée. Essaie encore ! |
| `ui.maze-clear` | Effacer |
| `ui.maze-clear-all` | Tout effacer |
| `ui.maze-roof` | le toit |
| `ui.maze-cellar` | cave |
| `ui.next` | Continuer |
| `ui.open-note` | Ouvrir l'enveloppe |
| `ui.progress` | Doudou libéré : {done} sur {total} |
| `ui.resume` | Te revoilà ! Doudou t'attend toujours dans la cheminée. |
| `ui.continue` | Reprendre la mission |
| `ui.sound-off` | Couper le son |
| `ui.sound-on` | Remettre le son |
| `ui.doudou-label` | Doudou — étape {k} |
| `ui.image-missing` | (image à venir) |
| `ui.balance-weigh` | Peser |
| `ui.balance-reset` | Tout remettre |
| `ui.balance-choose` | C'est celle-ci ! |
| `ui.balance-help-weigh` | Les deux plateaux attendent leurs meules. |
| `ui.balance-help-choose` | Choisis la meule creuse. |
| `ui.balance-counter` | Pesée {n} sur 2 |
| `ui.balance-locked` | Plus de pesée : désigne la creuse. |
| `ui.balance-left` | Pesée {n} : {left} contre {right} — le plateau de gauche remonte. |
| `ui.balance-right` | Pesée {n} : {left} contre {right} — le plateau de droite remonte. |
| `ui.balance-level` | Pesée {n} : {left} contre {right} — la balance reste droite. |
| `ui.balance-unequal` | Mets autant de meules de chaque côté. |
| `ui.balance-not-yet` | Tes pesées ne le prouvent pas encore. |
| `ui.balance-wheel` | Meule {n} |
| `ui.balance-plate-left` | Plateau de gauche |
| `ui.balance-plate-right` | Plateau de droite |
| `ui.balance-shelf` | L'étagère |
| `ui.wallgo-rules` | Règles |
| `ui.wallgo-rules-title` | Règles du duel |
| `ui.wallgo-rules-1` | Pose d'abord deux pions de plus, un à chaque tour. |
| `ui.wallgo-rules-2` | Ensuite, déplace un de tes pions de deux cases au plus, sans traverser de mur ni de pion. |
| `ui.wallgo-rules-3` | Après chaque déplacement, construis un mur sur un côté de la case de ce pion. |
| `ui.wallgo-rules-4` | Quand chaque zone fermée ne contient plus que des pions d'une seule couleur, la partie s'arrête : celle qui a le plus de cases dans ses zones gagne. |
| `ui.wallgo-rules-art-1` | Un petit plateau : un pion rouge en pointillé se pose sur une case libre. |
| `ui.wallgo-rules-art-2` | Un pion rouge avance de deux cases en L ; un mur au-dessus et un pion noir à sa droite lui barrent le passage. |
| `ui.wallgo-rules-art-3` | Le pion rouge qui vient d'avancer construit un mur sur le côté droit de sa case. |
| `ui.wallgo-rules-art-4` | Deux zones fermées par des murs : douze cases pour les pions rouges, huit pour les pions noirs. |
| `ui.wallgo-rules-prev` | Étape précédente |
| `ui.wallgo-rules-next` | Étape suivante |
| `ui.wallgo-rules-close` | Fermer |
| `ui.wallgo-rules-done` | J'ai compris |
| `ui.wallgo-you` | Tu joues les pions rouges. |
| `ui.wallgo-place` | Pose un pion sur une case libre. |
| `ui.wallgo-move` | Touche un de tes pions, puis la case où il va (ou construis un mur sans bouger). |
| `ui.wallgo-wall` | Construis un mur autour de ton pion. |
| `ui.wallgo-thinking` | The Devil réfléchit… |
| `ui.wallgo-score` | Toi : {me} cases, The Devil : {them} cases. |
| `ui.wallgo-credits` | Go bloqueur d'après Wall Go de Gary Chu (licence MIT) |
| `ui.wallgo-cell` | Ligne {row}, colonne {col} |
| `ui.wallgo-mine` | ton pion |
| `ui.wallgo-theirs` | pion de The Devil |
| `ui.wallgo-wall-top` | Mur en haut |
| `ui.wallgo-wall-left` | Mur à gauche |
| `ui.wallgo-wall-right` | Mur à droite |
| `ui.wallgo-wall-bottom` | Mur en bas |
| `ui.wallgo-lost` | Perdu, cette fois. Il faut gagner pour passer : rejoue ! |
| `ui.wallgo-tie` | Égalité ! Il faut gagner pour passer : rejoue ! |
| `ui.wallgo-replay` | Rejouer |
| `name.doudou` | Doudou |
| `name.pipoune` | Pipoune |
| `name.mimoune` | Mimoune |
| `name.devil` | The Devil |

### Écran final

| id | texte |
| :--- | :--- |
| `final.title` | Doudou est libre ! |
| `final.text` | Dans un dernier nuage de suie, le Père Noël Doudou atterrit dans l'âtre. Il se relève, s'époussette, et te tend un paquet pendant que Mimoune renifle sa barbe pleine de fromage. |
| `final.doudou` | Merci, Pipoune. Et merci Mimoune. Ça, c'est pour toi. Joyeux Noël ! |
| `final.image-alt` | Le cadeau de Pipoune |
| `final.voucher` | Bon cadeau |
| `final.caption` | Bon pour un atelier de peinture dans le noir, à deux, rien que toi et moi. |
| `final.from` | De la part du Père Noël Doudou |
| `final.end` | Fin |
| `final.end-text` | Joyeux Noël, Pipoune. |
| `final.replay-gift` | Revoir le cadeau |

### Émotions des dialogues

Les émotions sont celles des portraits de `docs/art-direction.md` ; `sur-de-lui` et `furieux` sont les deux portraits de The Devil, à dessiner avec ses images.
Une didascalie (ce qui décrit la scène, sans être dit par un personnage) parle `narration`, sans émotion ni personnage en face (`-`) : elle s'affiche dans le cadre, en italique, sans nom ni portrait.

| réplique | parle | émotion | en face | émotion en face |
| :--- | :--- | :--- | :--- | :--- |
| step1.success | doudou | penaud | pipoune | amusee |
| step1.pipoune | pipoune | amusee | doudou | penaud |
| step2.success | doudou | ravi | pipoune | amusee |
| step2.pipoune | pipoune | exasperee | doudou | penaud |
| step3.success | doudou | ravi | pipoune | amusee |
| step3.pipoune | pipoune | amusee | doudou | mauvaise-foi |
| step4.success | doudou | penaud | pipoune | pensive |
| step4.pipoune | pipoune | pensive | doudou | penaud |
| step5.intro | narration | - | - | - |
| step5.devil | devil | sur-de-lui | pipoune | pensive |
| devil.defeat | devil | furieux | pipoune | amusee |
| devil.win | devil | sur-de-lui | pipoune | exasperee |
| step5.success | doudou | ravi | pipoune | amusee |
| step5.pipoune | pipoune | amusee | doudou | ravi |
| final.text | narration | - | - | - |
| final.doudou | doudou | ravi | pipoune | emue |
| final.pipoune | pipoune | emue | doudou | ravi |
| hint | mimoune | malicieuse | pipoune | pensive |

## Hors scénario

- Pas de chronomètre, pas de score, pas de défaite : on peut se tromper autant qu'on veut et demander des indices ; contre The Devil, une partie perdue se rejoue.
- Les énoncés complets des énigmes, leurs solutions et les indices de Mimoune ne sont pas ici : la feature d'intégration des énigmes les écrit, à partir des énigmes choisies par Benjamin (réécrites dans l'histoire, jamais copiées telles quelles).
- Le jeu ne se rejoue pas à plusieurs et ne garde aucune donnée en dehors de la progression du navigateur.
