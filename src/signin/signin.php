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
    <div id="formDiv">
        <form method="post" id="signinForm" action="signin.php" enctype="multipart/form-data">
            <div class="row">
                <span>Nom:</span>
                <input type="text" name="nom" required>
            </div>

            <div class="row">
                <span>Prénom:</span>
                <input type="text" name="prenom" required>
            </div>

            <div class="row">
                <span>Identifiant:</span>
                <input type="text" name="id" required>
            </div>

            <div class="row">
                <span>Mot de passe:</span>
                <input type="password" name="pwd" required>
            </div>

            <div class="row">
                <span>Sexe:</span>
                <span>
                    Homme <input type="radio" name="sexe" value="H">
                    Femme <input type="radio" name="sexe" value="F">
                </span>
            </div>

            <div class="row">
                <span>Ville:</span>
                <input type="text" name="ville" required>
            </div>

            <div class="uploadRow">
                <span>Photo (max 100ko):</span>
                <input type="file" name="photo" accept="image/png|image/jpeg|.png|.jpeg|.jpg|.jpe">
            </div>

            <div class="submitRow">
                <input type="submit" value="S'inscrire">
            </div>

            <?php
            session_start();
            if (isset($_SESSION["error"])) {
                echo '<div id="error">'.$_SESSION["error"].'</div>';
                unset($_SESSION["error"]);
            }
            ?>
        </form>
    </div>
</body>
</html>


<?php
if (!empty($_SESSION["error"]))
{
    exit;
}

if (!isset($_POST["id"], $_POST["pwd"], $_POST["nom"], $_POST["prenom"], $_POST["sexe"], $_POST["ville"]))
{
    exit;
}


$id     = $_POST["id"];
$nom    = $_POST["nom"];
$prenom = $_POST["prenom"];
$sexe   = $_POST["sexe"];
$ville  = $_POST["ville"];
$pwdHashed = hash("sha256", $_POST["pwd"]);


// connexion DB
$bdd = new SQLite3('../app.db');

$bdd = new mysqli($host,$user,$pass,$base);
if ($bdd->connect_errno) {
    echo("Failed to connect to db: " . $bdd->connect_error);
    exit;
}
mysqli_set_charset($bdd, "utf8");


// vérif si id existe déjà
$q = $bdd->prepare("SELECT 1 FROM users WHERE id = ?");
$q->bind_param("s", $id);
$q->execute();
$r = $q->get_result();
if ($r->fetch_assoc()) {
    $_SESSION["error"] = "Identifiant déjà existant.";
    header("location: signin.php");
    exit;
}
$q->close();


// verif+save photo
$filename = null;
if (isset($_FILES["photo"]) && $_FILES["photo"]["error"] === UPLOAD_ERR_OK)
{

    if ($_FILES["photo"]["size"] > 100 * 1024)
    {
        $_SESSION["error"] = "Fichier trop volumineux (max 100ko).";
        header("location: signin.php");
        exit;
    }

    $ext = strtolower(pathinfo($_FILES["photo"]["name"], PATHINFO_EXTENSION));
    echo $_FILES["photo"]['tmp_name'];
    $fileType = mime_content_type($_FILES["photo"]['tmp_name']);
    if (!in_array($fileType, ["image/png", "image/jpeg"]) || !in_array($ext, ["png", "jpeg", "jpg", "jpe"]))
    {
        $_SESSION["error"] = "Format d'image non autorisé (autorisés: png, jpeg, jpg, jpe).";
        header("location: signin.php");
        exit;
    }
    
    $filename = pathinfo($_FILES["photo"]["tmp_name"], PATHINFO_FILENAME) . "." . $ext;
    move_uploaded_file($_FILES["photo"]["tmp_name"], "uploads/" . $filename);
}


// insert into db
$q = $bdd->prepare("INSERT INTO users (id, nom, prenom, sexe, ville, photo, passwordhash) VALUES (?, ?, ?, ?, ?, ?, ?)");
$q->bind_param("sssssss", $id, $nom, $prenom, $sexe, $ville, $filename, $pwdHashed);
$q->execute();
$q->close();

$bdd->close();

header("location: login.php");
?>
