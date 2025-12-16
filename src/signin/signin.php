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
            <span>CREER UN COMPTE</span>
        </div>
        <div class="creditentialDiv">
        <form method="post" class="formDiv" id="signinForm" action="signin.php" enctype="multipart/form-data">
                <div class="row">
                    <span>USERNAME</span>
                    <input type="text" class ="inputZone " placeholder="username" maxlength="20" spellcheck="false" name="username">
                </div>
        
                <div class="row">
                    <span>Mot de passe</span>
                    <input type="password" class ="inputZone " placeholder="••••••••" maxlength="20" spellcheck="false" name="pwd">
                </div>
                <div class="submitRow">
                    <input type="submit" value="S'inscrire">
                </div>
        </div>


            <?php
            session_start();
            if (isset($_SESSION["error"])) {
                echo '<div id="error">'.$_SESSION["error"].'</div>';
                unset($_SESSION["error"]);
            }
            ?>
            <div class="text">Déjà inscrit? Connectez-vous <a href="../login/login.php">ici</a></div>
        </form>
    </div>
</body>
</html>


<?php
if (!empty($_SESSION["error"]))
{
    exit;
}

if (!isset($_POST["pwd"], $_POST["username"]))
{
    exit;
}


$username   = $_POST["username"];
$pwdHashed = hash("sha256", $_POST["pwd"]);


// connexion DB
$bdd = new SQLite3('../app.db');


// vérif si id existe déjà
$q = $bdd->prepare("SELECT 1 FROM user_account WHERE username = :username");
$q->bindValue(':username', $username, SQLITE3_TEXT);

$result = $q->execute();
$row = $result->fetchArray(SQLITE3_ASSOC);

if ($row !== false) {
    $_SESSION["error"] = "Nom d'utilisateur déjà existant.";
    header("Location: signin.php");
    exit;
}

$result->finalize();
$q->close();




// insert into db
$query = $bdd->prepare("
    INSERT INTO user_account (username, password, creationDate)
    VALUES (:username, :password, :creationdate)
");

$query->bindValue(':username', $username, SQLITE3_TEXT);
$query->bindValue(':password', $pwdHashed, SQLITE3_TEXT);
$query->bindValue(':creationdate', date("d/m/Y"), SQLITE3_TEXT);


$result = $query->execute();

$query->close();
$bdd->close();


header("location: ../login/login.php");
?>
