sections.calendar = ["▦", "Calendar", "التقويم"];

let month = new Date(),
    selected = "";

PAGES.calendar = function () {
    const y = month.getFullYear(),
        m = month.getMonth(),
        first = new Date(y, m, 1).getDay(),
        count = new Date(y, m + 1, 0).getDate(),
        events = [
            ...data.tasks.map((x) => ({ ...x, when: x.due_date, k: "tasks" })),
            ...data.exams.map((x) => ({ ...x, when: x.date, k: "exams" })),
        ],
        day = selected || today();

    setText("#monthName", month.toLocaleDateString(data.settings.language, { month: "long", year: "numeric" }));

    let cells = "<div></div>".repeat(first);
    for (let i = 1; i <= count; i++) {
        const d = dateKey(new Date(y, m, i));
        const titles = events
            .filter((x) => x.when === d)
            .map((x) => `<span class="event">${esc(x.title)}</span>`)
            .join("");
        cells += `<div class="day ${d === today() ? "today" : ""}" data-day="${d}">${i}${titles}</div>`;
    }
    $("#days").insertAdjacentHTML("beforeend", cells);

    setText("#selectedDay", day);
    $("#events").innerHTML =
        events
            .filter((x) => x.when === day)
            .map((x) => rows([x], x.k))
            .join("") || empty();
};

document.addEventListener("click", (e) => {
    let b = e.target.closest("button,[data-day]");
    if (!b) return;
    if (b.dataset.month) {
        month = new Date(month.getFullYear(), month.getMonth() + Number(b.dataset.month), 1);
        render();
    }
    if (b.dataset.day) {
        selected = b.dataset.day;
        render();
    }
});
