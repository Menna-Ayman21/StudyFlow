sections.exams = ["◇", "Exams", "الامتحانات"];

schemas.exams = [
    ["title", "Title", "العنوان"],
    ["subject_id", "Subject", "المادة", "subject"],
    ["date", "Date", "التاريخ", "date"],
    ["time", "Time", "الوقت", "time"],
    ["location", "Location", "المكان"],
    ["kind", "Type", "النوع", "Quiz|Midterm|Final"],
    ["readiness", "Readiness %", "الاستعداد %", "number"],
];

COLLECTIONS.exams = {
    fill(el, set, x) {
        set("when", `${x.date} · ${x.time}`);
        set("where", `${x.location} · ${x.kind}`);
        set("days", Math.ceil((new Date(x.date + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000));
        set("percent", x.readiness + "%");
        el.querySelector(".progress span").style.width = Math.max(0, Math.min(100, Number(x.readiness) || 0)) + "%";
    },
};

PAGES.exams = collection;
