<?php
$db = new SQLite3('../app.db');
$query = $db->query("SELECT username, temps, score, nbCoups, replay FROM games ORDER BY score DESC");
$i = 1;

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
    <title>Classement Mini-Golf</title>
    <link rel="stylesheet" href="style.css">
</head>


<body>
    <header>
        <div class="menuButton">
            <button onclick="location.href='../menu/';">Menu</button>
        </div>
        <h1 class="title">Classement Mini-Golf</h1>
        <div class="menuButton">
            <button>    </button>
        </div>
    </header>

    
    <div class="tableContainer">
        <table>
            <tr>
                <th>Position</th>
                <th>Joueur</th>
                <th>Score Total</th>
                <th>Temps</th>
                <th>Nb de coups</th>
                <th>Replay</th>
            </tr>
             <?php while ($row = $query->fetchArray(SQLITE3_ASSOC)) { ?>
            <tr>
                <td><?= $i ?></td>
                <td><?= htmlspecialchars($row['username']) ?></td>
                <td><?= htmlspecialchars($row['score']) ?></td>                
                <td><?= formatTime((int)$row['temps'])?></td>
                <td><?= htmlspecialchars($row['nbCoups']) ?></td>
                <td>
                    <?php if (!empty($row['replay'])): ?>
                        <button class="replayButton" onclick="location.href='../game/index.html?replay=1&replayUsername=<?= urlencode($row['joueur']) ?>&data=<?= urlencode($row['replay']) ?>'"></button>
                    <?php endif; ?>
                </td>
            </tr>
            <?php $i++;} ?>
        </table>
    </div>

</body>
</html>

