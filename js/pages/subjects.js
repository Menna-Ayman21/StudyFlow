sections.subjects = ["▤", "Subjects", "المواد"];

schemas.subjects = [
    ["name", "Subject name", "اسم المادة"],
    ["code", "Code", "الكود"],
    ["instructor", "Instructor", "المحاضر"],
    ["credit_hours", "Credit hours", "الساعات", "number"],
    ["color", "Color", "اللون", "color"],
    ["description", "Description", "الوصف", "textarea"],
];

COLLECTIONS.subjects = {
    filterOptions: () => [],
    fill(el, set, x) {
        const p = progress(data.tasks.filter((t) => t.subject_id === x.id));
        set("info", `${x.code} · ${x.credit_hours} h`);
        set("instructor", x.instructor);
        set("percent", p + "%");
        el.querySelector(".progress span").style.width = Math.max(0, Math.min(100, Number(p) || 0)) + "%";
    },
};

PAGES.subjects = collection;
