sections.settings = ["⚙", "Settings", "الإعدادات"];

schemas.settings = [
    ["name", "Student name", "اسم الطالب"],
    ["theme", "Theme", "المظهر", "light|dark"],
    ["language", "Language", "اللغة", "en|ar"],
];

PAGES.settings = function () {
    setText("#settingsName", data.settings.name);
};

document.addEventListener("click", (e) => {
    if (e.target.closest("button")?.id === "backup") {
        let url = URL.createObjectURL(
            new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
        );
        let a = document.createElement("a");
        a.href = url;
        a.download = "studyflow-backup.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
});
