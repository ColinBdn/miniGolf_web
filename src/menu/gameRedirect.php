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

        body {
            background-image: url("/img/mainmenu.jpg");
            background-size: cover;
            background-attachment: fixed;
            background-position: 50% 00%;
            margin: 0;
        }

        #container
        {
            display: flex;
            flex-direction: column;
            height: 100%;
            width: 100%;
            justify-content: center;
            align-items: center;
        }

        span
        {
            margin-bottom: 5vmin;
            width: 60vw;
            height: 12vmin;

            font-size: 3vmin;
            background: #04ca71ff;
            border: 0.4vmin solid #145b3b;

            text-align: center;
            align-content: center;

            font-family: "Impact", sans-serif;
            color: antiquewhite;
            box-shadow: inset 0 0 1vmin rgba(0, 0, 0, 0.2);
        }

        button {
            margin-top: 2vmin;
            width: 40vw;
            height: 9vmin;

            font-size: 2.5vmin;
            background: #2da36d;
            border: 0.4vmin solid #145b3b;
            border-radius: 1vmin;

            text-align: center;

            font-family: "Impact", sans-serif;
            color: antiquewhite;
            box-shadow: inset 0 0 1vmin rgba(0, 0, 0, 0.2);

            transition:
                transform 0.3s ease,
                height 0.3s ease,
                margin 0.3s ease,
                font-size 0.3s ease;
        }

        button:hover {
            transform: scale(1.1);
            transition:
                transform 0.3s ease;
        }       

    </style>
</head>

<body>
    <div id="container">
        <span>Vous n'êtes pas connecté, si vous continuez les scores ne seront pas enregistré</span>

        <button onclick="location.href='/game/index.html'">clicker ici pour continuer quand même</button>
        <button onclick="location.href='/menu/index.php'">clicker ici pour retourner au menu</button>
    </div>
</body>
</html>