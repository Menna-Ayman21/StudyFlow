const $ = (s) => document.querySelector(s),
    esc = (v) =>
        String(v ?? "").replace(
            /[&<>"']/g,
            (c) =>
                ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
                    c
                ],
        );

const sections = {};
const schemas = {};
const PAGES = {};
const HTML = {}; // محتوى ملفات pages/*.html
const COLLECTIONS = {};

const NAV_ORDER = [
    "dashboard",
    "subjects",
    "tasks",
    "exams",
    "calendar",
    "notes",
    "focus",
    "settings",
];

let data = {
        subjects: [],
        tasks: [],
        exams: [],
        notes: [],
        settings: { name: "Student", theme: "light", language: "en" },
    },
    page = "dashboard",
    query = "",
    filter = "",
    sort = "default";

const tr = (a, b) => (data.settings.language === "ar" ? b : a),
    label = (k) => sections[k][data.settings.language === "ar" ? 2 : 1],
    today = () => dateKey(new Date()),
    dateKey = (d) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    subject = (id) => data.subjects.find((x) => x.id === id),
    statusLabel = (s) =>
        ({
            todo: tr("To do", "مطلوب"),
            in_progress: tr("In progress", "قيد التنفيذ"),
            completed: tr("Completed", "مكتمل"),
            low: tr("Low", "منخفض"),
            medium: tr("Medium", "متوسط"),
            high: tr("High", "مرتفع"),
            0: tr("No", "لا"),
            1: tr("Yes", "نعم"),
        })[s] || s;

async function api(action, type, body = {}) {
    let r = await fetch(
        `php/${action}.php${action === "read" ? "?type=" + encodeURIComponent(type) : ""}`,
        action === "read"
            ? { cache: "no-store" }
            : {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ type, ...body }),
              },
    );
    let v = await r.json();
    if (r.status === 401) location.href = "login.html";
    if (!r.ok) throw Error(v.error || "Request failed");
    return v;
}
function translate(root) {
    if (data.settings.language === "ar")
        root.querySelectorAll("[data-ar]").forEach((el) => (el.textContent = el.dataset.ar));
}
const setText = (selector, value) => ($(selector).textContent = value);

async function loadPages() {
    await Promise.all(
        NAV_ORDER.map(async (k) => {
            const r = await fetch(`pages/${k}.html`, { cache: "no-store" });
            if (!r.ok) throw Error(`Missing pages/${k}.html`);
            HTML[k] = await r.text();
        }),
    );
}
async function load() {
    await Promise.all(
        Object.keys(data).map(async (k) => (data[k] = await api("read", k))),
    );
}

let toastTimeout;
function toast(s) {
    $("#toast").textContent = s;
    $("#toast").style.display = "block";
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => ($("#toast").style.display = "none"), 3500);
}

const progress = (items) =>
        items.length
            ? Math.round(
                  (items.filter((x) => x.status === "completed").length / items.length) *
                      100,
              )
            : 0,
    bar = (n) =>
        `<div class="progress"><span style="width:${Math.max(0, Math.min(100, Number(n) || 0))}%"></span></div>`,
    empty = () =>
        `<div class="empty">${tr("Nothing here yet.", "لا توجد بيانات بعد.")}</div>`;
function rows(items, k) {
    return items.length
        ? items
              .map(
                  (x) =>
                      `<div class="row"><div><strong>${esc(x.title || x.name)}</strong><br><small>${esc(subject(x.subject_id)?.name || "")} · ${esc(x.due_date || x.date || "")}</small></div><button data-edit="${k}:${esc(x.id)}">${tr("View", "عرض")}</button></div>`,
              )
              .join("")
        : empty();
}

function apply() {
    document.documentElement.lang = data.settings.language;
    document.documentElement.dir = data.settings.language === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("dark", data.settings.theme === "dark");
    $(".avatar").textContent = data.settings.name[0] || "S";
    $("#language").textContent = tr("عربي", "English");
    $("#logout").textContent = tr("Log out", "خروج");
    $("#cancel").textContent = tr("Cancel", "إلغاء");
    $("#save").textContent = tr("Save", "حفظ");
}

function go(k) {
    page = k;
    query = "";
    filter = "";
    sort = "default";
    $("#sidebar").classList.remove("open");
    render();
}
function render() {
    apply();
    $("#navigation").innerHTML = NAV_ORDER.map(
        (k) =>
            `<button class="${page === k ? "active" : ""}" data-go="${k}">${sections[k][0]} &nbsp; ${label(k)}</button>`,
    ).join("");
    $("#crumb").textContent = tr("Workspace", "مساحة العمل") + " / " + label(page);
    $("#view").innerHTML = HTML[page]; // 1) حط الـ HTML
    translate($("#view")); // 2) ترجمه
    PAGES[page](); // 3) املاه بالبيانات
}

async function preference(key, value) {
    try {
        await api("update", "settings", { data: { ...data.settings, [key]: value } });
        await load();
        render();
    } catch (e) {
        toast(e.message);
    }
}
document.addEventListener("click", (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.go) go(b.dataset.go);
    switch (b.id) {
        case "menu":
            $("#sidebar").classList.toggle("open");
            break;
        case "theme":
            preference("theme", data.settings.theme === "dark" ? "light" : "dark");
            break;
        case "language":
            preference("language", tr("ar", "en"));
            break;
        case "logout":
            api("auth", "logout").then(() => (location.href = "login.html"));
            break;
    }
});

document.addEventListener("DOMContentLoaded", () =>
    loadPages()
        .then(load)
        .then(render)
        .catch((e) => {
            $("#view").innerHTML =
                "<article><h2>Unable to load StudyFlow</h2><p>Run this project through Apache / XAMPP, not by opening the HTML file directly.</p><p>" +
                esc(e.message) +
                "</p></article>";
        }),
);
