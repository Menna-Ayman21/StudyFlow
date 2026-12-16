<?php require "common.php";
postOnly();
$v = input();
$t = $v["type"] ?? "";
pathFor($t);
$row = validate($t, $v["data"] ?? []);
mutate($t, function (&$data) use ($v, $row, $t) {
    if ($t === "settings") {
        $data = $row;
        return $data;
    }
    foreach ($data as &$item) {
        if ($item["id"] === ($v["id"] ?? null)) {
            $item = array_merge($item, $row);
            return $item;
        }
    }
    fail("Not found", 404);
});
