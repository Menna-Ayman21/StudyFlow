let editing = null;

function openEditor(k, id) {
    let x = k === "settings" ? data.settings : data[k].find((x) => x.id === id) || {};
    editing = { k, id };
    $("#modalTitle").textContent =
        (id || k === "settings" ? tr("Edit", "تعديل") : tr("Add", "إضافة")) +
        " · " +
        label(k);
    $("#fields").innerHTML = schemas[k]
        .map(([key, en, ar, type = "text"]) => {
            let val =
                x[key] ??
                {
                    color: "#7c3aed",
                    credit_hours: 3,
                    readiness: 0,
                    due_date: today(),
                    date: today(),
                    time: "10:00",
                    priority: "medium",
                    status: "todo",
                    pinned: "0",
                }[key] ??
                "";
            let opts =
                type === "subject"
                    ? [
                          ["", tr("None", "بدون مادة")],
                          ...data.subjects.map((s) => [s.id, s.name]),
                      ]
                    : type.includes("|")
                      ? type.split("|").map((v) => [v, statusLabel(v)])
                      : null;
            return (
                `<label for="f_${key}">${tr(en, ar)}</label>` +
                (opts
                    ? `<select id="f_${key}" name="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(val) === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`
                    : type === "textarea"
                      ? `<textarea id="f_${key}" name="${key}">${esc(val)}</textarea>`
                      : `<input id="f_${key}" name="${key}" type="${type}" value="${esc(val)}" ${["name", "title", "date", "due_date", "credit_hours", "readiness"].includes(key) ? "required" : ""} ${type === "number" ? `min="0" max="${key === "readiness" ? 100 : 30}"` : ""}>`)
            );
        })
        .join("");
    $("#modal").showModal();
}

$("#editor").onsubmit = async (e) => {
    e.preventDefault();
    let { k, id } = editing;
    $("#save").disabled = true;
    try {
        await api(id || k === "settings" ? "update" : "create", k, {
            id,
            data: Object.fromEntries(new FormData(e.target)),
        });
        await load();
        $("#modal").close();
        render();
        toast(tr("Saved successfully", "تم الحفظ بنجاح"));
    } catch (e) {
        toast(e.message);
    } finally {
        $("#save").disabled = false;
    }
};

document.addEventListener("click", async (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    let d = b.dataset;
    if (d.add) openEditor(d.add);
    if (d.edit) {
        let [k, id] = d.edit.split(":");
        openEditor(k, id);
    }
    if (d.delete) {
        let [k, id] = d.delete.split(":");
        if (confirm(tr("Delete this record?", "حذف هذا العنصر؟")))
            try {
                await api("delete", k, { id });
                await load();
                render();
                toast(tr("Deleted", "تم الحذف"));
            } catch (e) {
                toast(e.message);
            }
    }
    if (b.id === "close" || b.id === "cancel") $("#modal").close();
});
