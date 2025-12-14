<?php session_start(); ?>
<html>
    <head>
        <script type="module" src="index.js" defer></script>
        <link rel="stylesheet" href="style.css">  
        <meta charset="utf-8">     
    </head>
    <body>
        <header>
            <div class="cloudLayer">
                <img src="/public/img/cloud1.png" class="cloud c1">
                <img src="/public/img/cloud2.png" class="cloud c2">
                <img src="/public/img/cloud3.png" class="cloud c3">
                <img src="/public/img/cloud4.png" class="cloud c4">
                <img src="/public/img/cloud4.png" class="cloud c5">
            </div>
            <div class="title">MEIN<br>E-GOLF</div>
            <div class="profile"></div>
        </header>
        
        <div id="container">
            <div id="sideButtons">
                <div onmouseenter="buttonEnter(this, '')" onmouseleave="buttonLeave(this, '')">
                    <button id="playButton" onclick="location.href='../game/';">Jouer</button>
                </div>
                <div onmouseenter="buttonEnter(this, '')" onmouseleave="buttonLeave(this, '')">
                    <button id="leaderboardButton" onclick="location.href='../classement/classement.php'">Classments</button>
                </div>
                <div onmouseenter="buttonEnter(this, 'TestMenu')" onmouseleave="buttonLeave(this, 'TestMenu')">
                    <button id="replaysButton">Replays</button>
                </div>
                <div onmouseenter="buttonEnter(this, '')" onmouseleave="buttonLeave(this, '')">
                    <button id="settingsButton">Paramètres</button>
                </div>
                
                <div onmouseenter="buttonEnter(this, 'profileMenu')" onmouseleave="buttonLeave(this, 'profileMenu')">
                    <button id="profileButton">Profile</button>
                </div>
            </div>
            <div id="hiddenMenu">
                <div id="profileMenu" onmouseenter="hiddenEnter(this, 'profileButton')" onmouseleave="hiddenLeave(this, 'profileButton')">
                    <div class="hiddenMenuTitle">Profil</div>
                    <?php 
                        if (isset($_SESSION['logged'])){
                            echo '
                                <button class="hiddenMenuButton"  onclick="location.href=\'../monCompte/monCompte.php\';">Mon Compte</button>
                                <button class="hiddenMenuButton">Succès</button>                
                                <button class="hiddenMenuButton" onclick="location.href=\'../login/logout.php\';">Deconnexion</button>';
                        }
                        else{
                            echo '<button class="hiddenMenuButton" onclick="location.href=\'../login/login.php\';">Se connecter</button>
                                <button class="hiddenMenuButton" onclick="location.href=\'../signin/signin.php\';">Créer un compte</button>';             
                        }
                        ?>

                </div>

                <div id="TestMenu" onmouseenter="hiddenEnter(this, 'replaysButton')" onmouseleave="hiddenLeave(this, 'replaysButton')">
                    <div class="hiddenMenuTitle">Test</div>
                    <button class="hiddenMenuButton">Test1</button>
                    <button class="hiddenMenuButton">Test2</button>                
                    <button class="hiddenMenuButton">Test3</button>
                </div>
            </div>
        </div>
    </body>
</html>


