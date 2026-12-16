<?php require "common.php";
respond(loadData($_GET["type"] ?? ""));
