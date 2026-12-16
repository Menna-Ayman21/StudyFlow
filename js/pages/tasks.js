sections.tasks = ["✓", "Tasks", "المهام"];

schemas.tasks = [
    ["title", "Title", "العنوان"],
    ["subject_id", "Subject", "المادة", "subject"],
    ["description", "Description", "الوصف", "textarea"],
    ["due_date", "Due date", "التسليم", "date"],
    ["priority", "Priority", "الأولوية", "low|medium|high"],
    ["status", "Status", "الحالة", "todo|in_progress|completed"],
];

let board = false;

COLLECTIONS.tasks = {
    filterKey: "status",
    filterOptions: () =>
        ["todo", "in_progress", "completed"].map((x) => [x, statusLabel(x)]),
    fill(el, set, x) {
        set("status", statusLabel(x.status));
        set("priority", statusLabel(x.priority));
        set("date", x.due_date);
    },
    layout: (a) =>
        board
            ? `<div class="kanban">${["todo", "in_progress", "completed"]
                  .map(
                      (s) =>
                          `<div><h3>${statusLabel(s)}</h3>${
                              a
                                  .filter((x) => x.status === s)
                                  .map((x) => card(x, page))
                                  .join("") || empty()
                          }</div>`,
                  )
                  .join("")}</div>`
            : "",
};

PAGES.tasks = function () {
    setText("#board", board ? tr("Grid", "بطاقات") : tr("Kanban", "لوحة المهام"));
    collection();
};

document.addEventListener("click", (e) => {
    if (e.target.closest("button")?.id === "board") {
        board = !board;
        render();
    }
});
