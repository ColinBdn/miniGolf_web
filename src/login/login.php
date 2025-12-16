<!DOCTYPE html>
<html>
<head>
    <title>Formulaire méthode POST</title>
    <meta charset="utf-8">
    <link rel="stylesheet" href="style.css">


<header>
    <div class="menuButton">
        <button onclick="location.href='../menu/';">Menu</button>
    </div>
    <h1 class="title">                </h1>
    <div class="menuButton">
        <button>    </button>
    </div>
</header>


<body>
    <div id="container">
        <div class="formTitle">
            <span>LOGIN</span>
        </div>
        <div class="creditentialDiv">
            <form class="formDiv", method="post" id="loginForm" action="login.php">
                <div class="row">
                    <span>Identifiant</span>
                    <input type="text" class ="inputZone " placeholder="username" maxlength="20" spellcheck="false" name="username">
                </div>
        
                <div class="row">
                    <span>Mot de passe</span>
                    <input type="password" class ="inputZone " placeholder="••••••••" maxlength="20" spellcheck="false" name="pwd">
                </div>
        
                <div class="submitRow">
                    <input type="submit" class value="SIGN IN">
                </div>
        </div>

            <?php
            session_start();
            if (isset($_SESSION["error"]))
            {
                unset($_SESSION["error"]);
                echo '<div id="error">mot de passe ou identifiant incorrect</div>';
            }
            ?>
            <div class="text">Nouveau? Veuillez vous inscrire <a href="../signin/signin.php">ici</a></div>
        </form>
    </div>
</body>
</html>



<?php
// return if post parameter are not set
if (!isset($_POST["username"], $_POST["pwd"]))
{
    return;
}

$username = $_POST["username"];
$pwdHashed = hash("sha256", $_POST["pwd"]); // c'est pas très sécuriser mais ça fera l'affaire


// connect to db
// $host='127.0.0.1:3306';
// $user="root";
// $pass="";
// $base="db_partie2";
// $bdd = new mysqli($host,$user,$pass,$base);
$bdd = new SQLite3('../app.db');


// check pass
$query = $bdd->prepare("SELECT username, password FROM user_account WHERE username = :username");
$query->bindValue(":username", $username, SQLITE3_TEXT);
$result = $query->execute();
$user = $result->fetchArray();
$query->close();

// reload if failed (and add an error flag)
if (!$user || $pwdHashed !== $user['password'])
{
    $_SESSION["error"] = "";
    header("location: login.php");
    return;
}


// update last connection
session_regenerate_id(true);
$_SESSION['username'] = $username;
$_SESSION['logged'] = '';
$_SESSION['lastLogin'] = date('d/m/Y à H:i');




$bdd->close();


//redirect to index
header("location: ../menu/index.php");
?>