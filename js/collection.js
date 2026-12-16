function card(x, k) {
    const el = $("#card").content.firstElementChild.cloneNode(true);
    translate(el);
    const set = (name, value) => {
        const target = el.querySelector(`[data-f="${name}"]`);
        if (target) target.textContent = value ?? "";
    };
    el.style.borderTop = `3px solid ${/^#[0-9a-f]{6}$/i.test(x.color || "") ? x.color : "#7c3aed"}`;
    set("subject", subject(x.subject_id)?.name);
    set("title", x.name || x.title);
    set("description", x.description);
    COLLECTIONS[k].fill(el, set, x);
    el.querySelector("[data-edit]").dataset.edit = `${k}:${x.id}`;
    el.querySelector("[data-delete]").dataset.delete = `${k}:${x.id}`;
    return el.outerHTML;
}

function collection() {
    const cfg = COLLECTIONS[page];
    const options = cfg.filterOptions ? cfg.filterOptions() : data.subjects.map((x) => [x.id, x.name]);
    options.forEach(([value, text]) => $("#filter").add(new Option(text, value)));
    $("#filter").value = filter;
    $("#sort").value = sort;
    $("#search").value = query;
    $("#search").placeholder = tr("Search...", "بحث...");
    $("#results").innerHTML = results();
}

function results() {
    let cfg = COLLECTIONS[page];
    let key = cfg.filterKey || "subject_id";
    let a = data[page].filter(
        (x) =>
            Object.values(x).join(" ").toLowerCase().includes(query.toLowerCase()) &&
            (!filter || x[key] === filter),
    );
    if (sort === "name")
        a.sort((x, y) => (x.name || x.title).localeCompare(y.name || y.title));
    if (sort === "date")
        a.sort((x, y) =>
            (x.date || x.due_date || x.created_at || "").localeCompare(
                y.date || y.due_date || y.created_at || "",
            ),
        );
    if (sort === "default" && cfg.defaultSort) cfg.defaultSort(a);
    let custom = cfg.layout ? cfg.layout(a) : "";
    return custom || `<div class="grid">${a.map((x) => card(x, page)).join("") || empty()}</div>`;
}

document.addEventListener("input", (e) => {
    if (e.target.id === "search") {
        query = e.target.value;
        $("#results").innerHTML = results();
    }
});
document.addEventListener("change", (e) => {
    if (e.target.id === "filter") {
        filter = e.target.value;
        $("#results").innerHTML = results();
    }
    if (e.target.id === "sort") {
        sort = e.target.value;
        $("#results").innerHTML = results();
    }
});
