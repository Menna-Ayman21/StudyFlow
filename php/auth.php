<?php require "common.php";
postOnly();
$v = input();
$t = $v["type"] ?? "";
if ($t === "logout") {
    session_destroy();
    respond(["ok" => true]);
}
$file = __DIR__ . "/../data/users.json";
$users = json_decode(file_get_contents($file), true) ?: [];
$email = strtolower(trim($v["email"] ?? ""));
$pass = (string) ($v["password"] ?? "");
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail("Invalid email");
}
$user = null;
foreach ($users as $u) {
    if ($u["email"] === $email) {
        $user = $u;
    }
}
if ($t === "signup") {
    $name = trim($v["name"] ?? "");
    if ($name === "") {
        fail("Name is required");
    }
    if (strlen($pass) < 6) {
        fail("Password must be at least 6 characters");
    }
    if ($user) {
        fail("Email already registered");
    }
    $user = [
        "id" => bin2hex(random_bytes(8)),
        "name" => $name,
        "email" => $email,
        "password" => password_hash($pass, PASSWORD_DEFAULT),
    ];
    $dir = __DIR__ . "/../data/" . $user["id"];
    mkdir($dir);
    foreach (["subjects", "tasks", "exams", "notes"] as $k) {
        copy(__DIR__ . "/../data/$k.json", "$dir/$k.json");
    }
    $settings = ["name" => $name, "theme" => "light", "language" => "en"];
    file_put_contents("$dir/settings.json", json_encode($settings));
    $users[] = $user;
    file_put_contents($file, json_encode($users, JSON_PRETTY_PRINT), LOCK_EX);
} elseif ($t === "login") {
    if (!$user || !password_verify($pass, $user["password"])) {
        fail("Wrong email or password", 401);
    }
} else {
    fail("Invalid action");
}
session_regenerate_id(true);
$_SESSION["user"] = $user["id"];
respond(["ok" => true]);
