<?php require "common.php";
postOnly();
$v = input();
$t = $v["type"] ?? "";
pathFor($t);
if ($t === "settings") {
    fail("Not supported");
}
$row = validate($t, $v["data"] ?? []);
$row["id"] = bin2hex(random_bytes(8));
$row["created_at"] = date("c");
mutate($t, function (&$data) use ($row) {
    $data[] = $row;
    return $row;
});
