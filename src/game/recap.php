<?php
session_start();

if (!isset($_POST['rounds'], $_POST['total']))
{
    die("wrong parameter");
}

$roundsJson = $_POST['rounds'] ?? '[]';
$rounds = json_decode($roundsJson, true);
if (json_last_error() !== JSON_ERROR_NONE)
{
    die('Invalid rounds payload');
}

$totalJson = $_POST['total'] ?? '{}';
$total = json_decode($totalJson, true);
if (json_last_error() !== JSON_ERROR_NONE)
{
    die('Invalid total payload');
}

$replayJson = $_POST['replay'] ?? null;
$replayUsernameJson = $_POST['replayUsername'] ?? null;
$replayUsername = json_decode($replayUsernameJson);

$isReplayView = isset($_POST['isReplay']) && $_POST['isReplay'] == 1;
if ($isReplayView)
{
    $username = $replayUsername;
}
elseif (isset($_SESSION['username']))
{
    $username = $_SESSION['username'];
}
else
{
    $username = "joueur anonyme";
}



if (!$isReplayView && isset($_SESSION['username']))
{
    $db = new SQLite3('../app.db');
    $score    = (int) $total['score'];
    $temps    = (int) $total['time'];
    $nbCoups  = (int) $total['nbShot'];
    $date     = date('Y-m-d H:i:s');
    
    $stmt = $db->prepare('INSERT INTO games (username, score, temps, nbCoups, date, replay) VALUES (:username, :score, :temps, :nbCoups, :date, :replay)');
    
    $stmt->bindValue(':username', $username, SQLITE3_TEXT);
    $stmt->bindValue(':score',  $score,    SQLITE3_INTEGER);
    $stmt->bindValue(':temps',  $temps,    SQLITE3_INTEGER);
    $stmt->bindValue(':nbCoups',$nbCoups,  SQLITE3_INTEGER);
    $stmt->bindValue(':date',   $date,     SQLITE3_TEXT);
    $stmt->bindValue(':replay', $replayJson, SQLITE3_TEXT);
    
    $result = $stmt->execute();
    if ($result === false)
    {
        die('Database insert failed');
    }
    
    $db->close();
}

?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>recap partie - MiniGolf</title>
    <link rel="stylesheet" href="style.css">
</head>

<body>

<header>
    <div class="menuButton">
        <button onclick="location.href='../menu/';">Menu</button>
    </div>
    <h1>RECAP</h1>
    <div class="menuButton">
        <button>       </button>
    </div>
</header>

<div class="profileContainer">

    <div class="profileCard">
        <h2><?= htmlspecialchars($username) ?></td></h2>
        <span class="subtitle">Joueur MiniGolf</span>
    </div>

    <div class="bestGame">
        <h3>Total</h3>
        <table>
            <tr>
                <th>Coups</th>
                <th>Temps</th>
                <th>Score</th>
            </tr>

            <tr>
                <td><?= htmlspecialchars($total['nbShot']) ?></td>
                <td><?= htmlspecialchars(round($total['time'], 3)) ?></td>
                <td><?= htmlspecialchars($total['score']) ?></td>
            </tr>
        </table>
    </div>

    <div class="bestGame">
        <h3>Par niveau</h3>
        <table>
            <tr>
                <th>Trou</th>
                <th>Coups</th>
                <th>Temps</th>
                <th>Score</th>
            </tr>

            <?php foreach ($rounds as $round): ?>
                <tr>
                    <td><?= htmlspecialchars($round['level']) ?></td>
                    <td><?= htmlspecialchars($round['nbShot']) ?></td>
                    <td><?= htmlspecialchars(round($round['time'], precision: 3)) ?></td>
                    <td><?= htmlspecialchars($round['score']) ?></td>
                </tr>
            <?php endforeach; ?>
        </table>
    </div>
</div>
</body>
</html>
