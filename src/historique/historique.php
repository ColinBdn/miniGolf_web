<?php
session_start();

if (!isset($_SESSION['username'])) {
    header('Location: ../login/');
    exit;
}

$db = new PDO('pgsql:');
$username = $_SESSION['username'];

$query = $db->prepare("
    SELECT score, temps, nbCoups, date, replay
    FROM games
    WHERE username = :username
    ORDER BY date DESC
");

$query->bindValue(':username', $username);
$query->execute();
$result = $query;

function formatTime($seconds) {
    $minutes = floor($seconds / 60);
    $seconds = $seconds % 60;
    return sprintf("%dm%02ds", $minutes, $seconds);
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Historique Mini-Golf</title>
    <link rel="stylesheet" href="style.css">
</head>

<body>

<header>
    <div class="menuButton">
        <button onclick="location.href='../menu/';">Menu</button>
    </div>

    <h1>Historique Mini-Golf</h1>

    <div class="menuButton">
        <button onclick="location.href='../monCompte/monCompte.php';">Profil</button>
    </div>
</header>

<div class="tableContainer">
    <table id="historyTable">
        <thead>
            <tr>
                <th data-col="0">Date</th>
                <th data-col="1">Score</th>
                <th data-col="2">Temps</th>
                <th data-col="3">Coups</th>
                <th>Replay</th>
            </tr>
        </thead>

        <tbody>
        <?php $i = 1; while ($row = $result->fetch(PDO::FETCH_ASSOC)) { ?>
            <tr>
                <td><?= htmlspecialchars($row['date'])?></td>
                <td><?= htmlspecialchars($row['score']) ?></td>
                <td><?= formatTime((int)$row['temps']) ?></td>
                <td><?= htmlspecialchars($row['nbcoups']) ?></td>
                <td>
                    <?php if (!empty($row['replay'])): ?>
                        <button class="replayButton" onclick="location.href='../game/index.html?replay=1&replayUsername=<?= urlencode($username) ?>&data=<?= urlencode($row['replay']) ?>'"></button>
                    <?php endif; ?>
                </td>
            </tr>
        <?php $i++; } ?>
        </tbody>
    </table>
</div>

<script src="tri.js"></script>
</body>
</html>
