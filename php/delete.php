<?php require "common.php";
postOnly();
$v = input();
$t = $v["type"] ?? "";
pathFor($t);
if ($t === "settings") {
    fail("Not supported");
}
$id = $v["id"] ?? "";
if ($t === "subjects") {
    foreach (["tasks", "exams", "notes"] as $related) {
        foreach (loadData($related) as $item) {
            if (($item["subject_id"] ?? "") === $id) {
                fail("Remove or reassign linked records first");
            }
        }
    }
}
mutate($t, function (&$data) use ($id) {
    foreach ($data as $i => $item) {
        if ($item["id"] === $id) {
            array_splice($data, $i, 1);
            return ["ok" => true];
        }
    }
    fail("Not found", 404);
});
