<?php
session_start();

$db = new SQLite3('../app.db');
$username = $_SESSION['username'];

$q = $db->prepare("
    SELECT temps, score, nbCoups, date
    FROM games
    WHERE joueur = :joueur
    ORDER BY score DESC
    LIMIT 1
");

$q->bindValue(':joueur', $username, SQLITE3_TEXT);

$result = $q->execute();
$bestGame = $result->fetchArray(SQLITE3_ASSOC);

$q->close();
$db->close();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Profil joueur - MiniGolf</title>
    <link rel="stylesheet" href="style.css">
</head>

<body>

<header>
    <div class="menuButton">
        <button onclick="location.href='../menu/';">Menu</button>
    </div>
    <h1>PROFIL JOUEUR</h1>
    <div class="menuButton">
        <button>       </button>
    </div>
</header>

<div class="profileContainer">

    <div class="profileCard">
        <h2><?= htmlspecialchars($username) ?></td></h2>
        <span class="subtitle">Joueur MiniGolf</span>
    </div>
<div class="accountStats">
    <div class="accountStatBox">
        <span class="accountStatLabel">Création du compte</span>
        <span class="accountStatValue">15/03/2024</span>
    </div>

    <div class="accountStatBox">
        <span class="accountStatLabel">Dernière connexion</span>
        <span class="accountStatValue">14/12/2025 à 21:42</span>
    </div>
</div>


    <div class="statsContainer">
        <div class="statBox">
            <span class="statValue">42</span>
            <span class="statLabel">Parties jouées</span>
        </div>

        <div class="statBox">
            <span class="statValue">28</span>
            <span class="statLabel">Victoires</span>
        </div>

        <div class="statBox">
            <span class="statValue">96</span>
            <span class="statLabel">Score moyen</span>
        </div>

        <div class="statBox">
            <span class="statValue">3m12s</span>
            <span class="statLabel">Temps moyen</span>
        </div>
    </div>

    <div class="bestGame">
        <h3>Meilleure partie</h3>

        <table>
            <tr>
                <th>Score</th>
                <th>Temps</th>
                <th>Coups</th>
                <th>Date</th>
            </tr>

            <?php if ($bestGame): ?>
                <tr>
                    <td><?= htmlspecialchars($bestGame['score']) ?></td>
                    <td><?= htmlspecialchars($bestGame['temps']) ?></td>
                    <td><?= htmlspecialchars($bestGame['nbCoups']) ?></td>
                    <td><?= htmlspecialchars($bestGame['date']) ?></td>
                </tr>
            <?php else: ?>
                <tr>
                    <td colspan="4">Aucune partie enregistrée</td>
                </tr>
            <?php endif; ?>
        </table>
    </div>

</div>

</body>
</html>
