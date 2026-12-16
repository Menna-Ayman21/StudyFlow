<?php
header("Content-Type: application/json; charset=utf-8");
session_start();
if (basename($_SERVER["SCRIPT_NAME"]) !== "auth.php" && empty($_SESSION["user"])) {
    fail("Please log in", 401);
}
function fail($message, $code = 400)
{
    http_response_code($code);
    echo json_encode(["error" => $message]);
    exit();
}
function respond($data)
{
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}
function input()
{
    $v = json_decode(file_get_contents("php://input"), true);
    if (!is_array($v)) {
        fail("Invalid JSON");
    }
    return $v;
}
function pathFor($type)
{
    if (
        !in_array(
            $type,
            ["subjects", "tasks", "exams", "notes", "settings"],
            true,
        )
    ) {
        fail("Invalid collection");
    }
    return __DIR__ . "/../data/" . $_SESSION["user"] . "/" . $type . ".json";
}
function loadData($type)
{
    $f = fopen(pathFor($type), "r");
    if (!$f) {
        fail("Cannot open data", 500);
    }
    flock($f, LOCK_SH);
    $data = json_decode(stream_get_contents($f), true);
    fclose($f);
    if (!is_array($data)) {
        fail("Invalid stored data", 500);
    }
    return $data;
}
function mutate($type, $callback)
{
    $f = fopen(pathFor($type), "r+");
    if (!$f) {
        fail("Cannot open data", 500);
    }
    if (!flock($f, LOCK_EX)) {
        fail("Cannot lock data", 500);
    }
    $data = json_decode(stream_get_contents($f), true);
    if (!is_array($data)) {
        fail("Invalid stored data", 500);
    }
    $result = $callback($data);
    $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($encoded === false) {
        fail("Encoding failed");
    }
    rewind($f);
    if (!ftruncate($f, 0) || fwrite($f, $encoded) !== strlen($encoded)) {
        fail("Save failed", 500);
    }
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
    respond($result);
}
function validate($type, $v)
{
    $schemas = [
        "subjects" => [ "name", "code","instructor","credit_hours", "color", "description", ],
        "tasks" => ["title","subject_id", "description", "due_date", "priority", "status", ],
        "exams" => [ "title", "subject_id", "date", "time", "location","kind","readiness",],
        "notes" => ["title", "subject_id", "content", "color", "pinned"],
        "settings" => ["name", "theme", "language"],
    ];
    $out = [];
    foreach ($schemas[$type] as $k) {
        $x = $v[$k] ?? "";
        if (!is_scalar($x)) {
            fail("Invalid field");
        }
        $out[$k] = trim((string) $x);
        if (strlen($out[$k]) > 20000) {
            fail("Field too long");
        }
    }
    if (trim($out["name"] ?? ($out["title"] ?? "")) === "") {
        fail("Name or title is required");
    }
    if (isset($out["subject_id"]) && $out["subject_id"] !== "") {
        $ids = array_column(loadData("subjects"), "id");
        if (!in_array($out["subject_id"], $ids, true)) {
            fail("Subject not found");
        }
    }
    foreach (["date", "due_date"] as $k) {
        if (
            isset($out[$k]) &&
            (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $out[$k]) ||
                !checkdate(
                    (int) substr($out[$k], 5, 2),
                    (int) substr($out[$k], 8, 2),
                    (int) substr($out[$k], 0, 4),
                ))
        ) {
            fail("Invalid date");
        }
    }
    if (
        isset($out["status"]) &&
        !in_array($out["status"], ["todo", "in_progress", "completed"], true)
    ) {
        fail("Invalid status");
    }
    if (
        isset($out["priority"]) &&
        !in_array($out["priority"], ["low", "medium", "high"], true)
    ) {
        fail("Invalid priority");
    }
    if (
        isset($out["color"]) &&
        !preg_match('/^#[0-9a-fA-F]{6}$/', $out["color"])
    ) {
        fail("Invalid color");
    }
    foreach (["credit_hours" => 30, "readiness" => 100] as $k => $max) {
        if (
            isset($out[$k]) &&
            (!is_numeric($out[$k]) || $out[$k] < 0 || $out[$k] > $max)
        ) {
            fail("Invalid number");
        }
    }
    return $out;
}
function postOnly()
{
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        fail("POST required", 405);
    }
}
