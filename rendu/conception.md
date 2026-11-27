# MeinE-Golf : dossier de conception

## 1. Description du projet

**MeinE-Golf** est un jeu de mini-golf jouable dans le navigateur.

- **Le jeu** : un parcours de 5 trous (cartes `map1` à `map5`, éditées avec Tiled) rendu avec PixiJS. Le joueur vise en tirant la balle, et la physique (collisions SAT) gère les rebonds sur les murs et obstacles.
- **Le score** : pour chaque trou, `score = 50 / (nbCoups + temps / 15)`. Moins de coups et moins de temps donnent un meilleur score. Le score de la partie est la somme des 5 trous.
- **Les comptes** : un visiteur peut jouer sans compte, mais sa partie n'est pas enregistrée. Un joueur inscrit et connecté voit ses parties sauvegardées en base.
- **Les replays** : chaque coup (trou, instant, force) est enregistré. Une partie sauvegardée peut être rejouée à l'identique depuis le classement ou l'historique.
- **Les pages** : menu, inscription, connexion, jeu, récapitulatif de fin de partie, classement général, historique personnel et profil (statistiques).

**Architecture technique**

| Couche | Technologie |
|---|---|
| Jeu (client) | TypeScript, PixiJS 8, SAT.js, Vite |
| Pages (serveur) | PHP 8 (sessions, PDO) |
| Base de données | PostgreSQL 17 |
| Déploiement | Docker Compose : un conteneur `web` (Apache + PHP) et un conteneur `db` (PostgreSQL) |

```mermaid
flowchart LR
    N[Navigateur] -->|HTTP :8080| W["web<br/>Apache + PHP<br/>+ build Vite"]
    W -->|PDO pgsql| D[("db<br/>PostgreSQL")]
```

## 2. User Stories

### Acteurs

- **Visiteur** : personne non connectée.
- **Joueur** : personne inscrite et connectée.

### Schéma

```mermaid
flowchart LR
    V((Visiteur))
    J((Joueur))

    subgraph Compte
        US1[US1 Créer un compte]
        US2[US2 Se connecter]
        US3[US3 Se déconnecter]
    end

    subgraph Jeu
        US4[US4 Jouer sans compte]
        US5[US5 Jouer une partie enregistrée]
        US6[US6 Voir le récapitulatif]
    end

    subgraph Consultation
        US7[US7 Consulter le classement]
        US8[US8 Regarder un replay]
        US9[US9 Consulter mon historique]
        US10[US10 Consulter mon profil]
    end

    V --> US1
    V --> US2
    V --> US4
    V --> US6
    V --> US7
    V --> US8

    J --> US3
    J --> US5
    J --> US6
    J --> US7
    J --> US8
    J --> US9
    J --> US10
```

### Détail

| # | En tant que… | je veux… | afin de… | Critères d'acceptation |
|---|---|---|---|---|
| US1 | visiteur | créer un compte avec un pseudo et un mot de passe | sauvegarder mes parties | Le pseudo est unique, sinon un message d'erreur s'affiche. Une fois inscrit, je suis redirigé vers la connexion. |
| US2 | visiteur | me connecter | retrouver mes données | Si les identifiants sont faux, un message d'erreur s'affiche. Sinon, je suis redirigé vers le menu. |
| US3 | joueur | me déconnecter | sécuriser mon compte | La session est détruite et je reviens au menu. |
| US4 | visiteur | jouer sans compte | découvrir le jeu rapidement | Un avertissement indique que le score ne sera pas enregistré. |
| US5 | joueur | jouer les 5 trous | obtenir un score | À la fin, la partie (score, temps, coups, replay) est enregistrée. |
| US6 | joueur ou visiteur | voir un récapitulatif à la fin | analyser ma performance | Il affiche le total et le détail par trou (coups, temps, score). |
| US7 | joueur ou visiteur | consulter le classement | me comparer aux autres | Les parties sont triées par score décroissant, avec leur position. |
| US8 | joueur ou visiteur | regarder le replay d'une partie | voir comment elle a été jouée | Les tirs sont rejoués à l'identique, sans possibilité de jouer. |
| US9 | joueur | consulter mon historique | suivre ma progression | Mes parties sont listées par date décroissante, triables par colonne. |
| US10 | joueur | consulter mon profil | voir mes statistiques | Il affiche le nombre de parties, le score moyen, le temps moyen, ma meilleure partie, la date de création et la dernière connexion. |

### Pistes de user stories futures

- **US11** : en tant que joueur, je veux changer mon mot de passe.
- **US12** : en tant que joueur, je veux un classement par trou, pour voir les records de chaque niveau.
- **US13** : en tant que joueur, je veux affronter le « fantôme » (replay) du meilleur joueur.
- **US14** : en tant que joueur, je veux débloquer des succès (trou en un, parcours en moins de 60 s…).

## 3. Idées pour l'UI

### Parcours de navigation

```mermaid
flowchart TD
    M[Menu] -->|Jouer| R{Connecté ?}
    R -->|oui| G[Jeu]
    R -->|non| A[Avertissement : score non enregistré] --> G
    G --> RC[Récapitulatif]
    RC --> M
    M -->|Classements| C[Classement]
    C -->|Replay| GR[Jeu en mode replay]
    M -->|Profil| P{Connecté ?}
    P -->|non| L[Connexion] <--> S[Inscription]
    P -->|oui| MC[Mon compte]
    MC <--> H[Historique]
    H -->|Replay| GR
```

### Ligne graphique

- **Thème** : un « golf en plein air », comme le menu actuel (ciel avec nuages animés, verts `#2da36d` et `#04ca71`, bordures vert foncé `#145b3b`, police Impact couleur crème).
- **Boutons** : larges, aux coins arrondis, avec un léger zoom au survol. On garde le même style sur toutes les pages pour l'unité visuelle.
- **Tailles** : en `vmin` pour s'adapter aux écrans (déjà en place) ; il resterait à vérifier le rendu sur mobile, en portrait.

### Améliorations proposées

| Écran | Idée |
|---|---|
| Menu | Afficher le pseudo du joueur connecté dans le coin `profile`, avec son meilleur score. |
| Jeu | Une jauge de puissance et une ligne de visée en pointillés pendant le tir, et le numéro du trou affiché en grand au début de chaque niveau. |
| Jeu | Une animation (confettis, son) quand la balle tombe dans le trou, et un message « Trou en un ! ». |
| Récapitulatif | Une carte par trou avec une couleur selon la performance (or, argent, bronze), plus des boutons « Rejouer » et « Voir le classement ». |
| Classement | Un podium visuel pour le top 3, la ligne du joueur connecté mise en évidence, un filtre « mes parties » et une pagination. |
| Historique | Un graphique d'évolution du score au fil des parties. |
| Profil | Des cartes de statistiques avec icônes, et une progression vers les succès. |
| Connexion / inscription | Afficher les règles du mot de passe, un bouton pour l'afficher ou le masquer, et des erreurs sous le champ concerné. |
| Accessibilité | Un contraste suffisant pour le texte crème sur le vert clair, une navigation au clavier et des textes alternatifs sur les images. |

### Maquette indicative (écran de jeu)

```
┌─────────────────────────────────────────────┐
│ Menu        TROU 3 / 5        Coups 2  0:12 │
├─────────────────────────────────────────────┤
│                                             │
│     ████████                                │
│     █      █         ○ ← balle              │
│     █  ●   █          ⋱                     │
│     █ trou █           ⋱ ligne de visée     │
│     ████████                                │
│                                             │
│  Puissance [██████████░░░░░░]               │
└─────────────────────────────────────────────┘
```

## 4. MCD (Modèle Conceptuel de Données)

### 4.1 MCD actuellement implémenté en base

La base contient deux tables : `user_account` et `games`. Une partie est rattachée à son joueur par le pseudo (`username`).

```mermaid
erDiagram
    UTILISATEUR ||--o{ PARTIE : "joue"
    UTILISATEUR {
        int id PK
        text username UK
        text password "hash SHA-256"
        text creationDate
    }
    PARTIE {
        text username FK
        float score
        float temps
        int nbCoups
        text date
        text replay "JSON des coups"
    }
```

**Cardinalités (Merise)**

```
UTILISATEUR (0,n) ──── JOUER ──── (1,1) PARTIE
```

- Un utilisateur joue **0 à n** parties.
- Une partie est jouée par **exactement 1** utilisateur.

### 4.2 MCD conceptuel complet

Certaines données n'ont pas de table : les trous sont dans les fichiers `map*.json`, et le détail par trou et les coups sont dans le JSON `replay` ou calculés à la volée. Un MCD complet ferait apparaître ces entités :

```mermaid
erDiagram
    UTILISATEUR ||--o{ PARTIE : "joue"
    PARTIE ||--|{ RESULTAT_TROU : "se compose de"
    TROU ||--o{ RESULTAT_TROU : "concerne"
    RESULTAT_TROU ||--|{ COUP : "contient"

    UTILISATEUR {
        int id_utilisateur PK
        string pseudo UK
        string mot_de_passe
        date date_creation
        datetime derniere_connexion
    }
    PARTIE {
        int id_partie PK
        datetime date_partie
        float score_total
        float temps_total
        int nb_coups_total
    }
    TROU {
        int numero PK
        string fichier_carte
    }
    RESULTAT_TROU {
        int nb_coups
        float temps
        float score
    }
    COUP {
        int ordre
        float instant
        float force_x
        float force_y
    }
```

**Cardinalités (Merise)**

```
UTILISATEUR (0,n) ── JOUER ──────── (1,1) PARTIE
PARTIE      (1,n) ── COMPOSER ───── (1,1) RESULTAT_TROU
TROU        (0,n) ── CONCERNER ──── (1,1) RESULTAT_TROU
RESULTAT_TROU (1,n) ── CONTENIR ── (1,1) COUP
```

- Un **utilisateur** joue 0 à n **parties**, et une partie appartient à un seul utilisateur.
- Une **partie** se compose de 1 à n **résultats de trou** (5 pour un parcours complet).
- Un **trou** apparaît dans 0 à n résultats ; chaque résultat concerne un seul trou.
- Un **résultat de trou** contient au moins 1 **coup**. Les coups (instant et force du tir) servent à reconstruire le replay.

**Remarques pour une évolution du schéma**

- `PARTIE` pourrait référencer `UTILISATEUR` par `id_utilisateur` plutôt que par le pseudo (clé étrangère réelle).
- Les dates sont stockées en texte ; un type `DATE` ou `TIMESTAMP` permettrait des tris et calculs fiables.
- Le mot de passe est haché en SHA-256 sans sel ; `password_hash()` (bcrypt ou argon2) serait plus sûr.
- Les parties des visiteurs ne sont pas enregistrées. C'est pour ça que `PARTIE` a une participation (1,1) vers `UTILISATEUR`.
