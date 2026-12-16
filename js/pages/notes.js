sections.notes = ["▧", "Notes", "الملاحظات"];

schemas.notes = [
    ["title", "Title", "العنوان"],
    ["subject_id", "Subject", "المادة", "subject"],
    ["content", "Content", "المحتوى", "textarea"],
    ["color", "Color", "اللون", "color"],
    ["pinned", "Pinned", "مثبت", "0|1"],
];

COLLECTIONS.notes = {
    fill(el, set, x) {
        set("content", x.content);
        set("pin", x.pinned === "1" ? "📌" : "");
    },
    defaultSort: (a) => a.sort((x, y) => Number(y.pinned) - Number(x.pinned)),
};

PAGES.notes = collection;
