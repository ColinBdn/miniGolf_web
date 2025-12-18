<?php


function formatTime($seconds) {
    $minutes = floor($seconds / 60);
    $seconds = $seconds % 60;
    return sprintf("%dm%02ds", $minutes, $seconds);
}


session_start();

$db = new SQLite3('../app.db');
$username = $_SESSION['username'];
$lastLogin = $_SESSION['lastLogin'];

$q = $db->prepare("
    SELECT temps, score, nbCoups, date
    FROM games
    WHERE username = :username
    ORDER BY score DESC
    LIMIT 1
");

$q->bindValue(':username', $username, SQLITE3_TEXT);

$result = $q->execute();
$bestGame = $result->fetchArray(SQLITE3_ASSOC);

$q->close();

$q1 = $db->prepare("
    SELECT
        COUNT(*)              AS nb_parties,
        AVG(score)            AS score_moyen,
        AVG(temps)            AS temps_moyen
    FROM games
    WHERE username = :username
");

$q1->bindValue(':username', $username, SQLITE3_TEXT);

$result = $q1->execute();
$stats = $result->fetchArray(SQLITE3_ASSOC);

$q1->close();

$q2 = $db->prepare("
    SELECT creationDate
    FROM user_account
    WHERE username = :username
");

$q2->bindValue(':username', $username, SQLITE3_TEXT);

$result = $q2->execute();
$userAccount = $result->fetchArray(SQLITE3_ASSOC);

$q2->close();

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
        <span class="accountStatValue"><td><?= htmlspecialchars($userAccount['creationDate']) ?></td></span>
    </div>

    <div class="accountStatBox">
        <span class="accountStatLabel">Dernière connexion</span>
        <span class="accountStatValue"><td><?= htmlspecialchars($lastLogin) ?></td></span>
    </div>
</div>


    <div class="statsContainer">
        <div class="statBox">
            <span class="statValue"><?= (int) $stats['nb_parties'] ?></span>
            <span class="statLabel">Parties jouées</span>
        </div>

        <div class="statBox">
            <span class="statValue"><?= number_format($stats['score_moyen'], 1) ?></span>
            <span class="statLabel">Score moyen</span>
        </div>

        <div class="statBox">
            <span class="statValue"><?= formatTime((int)$stats['temps_moyen']) ?></span>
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
