<?php
session_start();

if (isset($_SESSION['username']))
{
    header("location: /game/index.html");
    return;
}
?>

<!doctype html>
<html lang="fr">
<head>
    <meta charset="UTF-8" />
    <title>MiniGolf</title>
    <style>
        html, body
        {
            margin: 0;
            overflow: hidden;
            height: 100%;
            width: 100%;
        }

        #container
        {
            display: flex;
            height: 100%;
            width: 100%;
            justify-content: center;
            align-items: center;
        }
    </style>
</head>

<body>
    <div id="container">
        <span>test</span>
    </div>
</body>
</html>