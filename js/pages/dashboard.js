sections.dashboard = ["▦", "Dashboard", "لوحة التحكم"];

PAGES.dashboard = function () {
    const upcoming = data.exams
        .filter((x) => x.date >= today())
        .sort((a, b) => a.date.localeCompare(b.date));

    setText("#date", new Date().toLocaleDateString(data.settings.language, { dateStyle: "full" }));
    setText("#studentName", data.settings.name);
    setText("#countSubjects", data.subjects.length);
    setText("#countTasks", data.tasks.filter((x) => x.status !== "completed").length);
    setText("#countExams", upcoming.length);
    setText("#completion", progress(data.tasks) + "%");
    setText("#dashClock", timeText());

    data.subjects.forEach((s) => {
        const row = $("#subjectRow").content.cloneNode(true);
        const p = progress(data.tasks.filter((t) => t.subject_id === s.id));
        row.querySelector("strong").textContent = s.name;
        row.querySelector(".progress span").style.width = p + "%";
        row.querySelector("b").textContent = p + "%";
        $("#subjectProgress").append(row);
    });
    if (!data.subjects.length) $("#subjectProgress").innerHTML = empty();

    $("#todayTasks").innerHTML = rows(data.tasks.filter((x) => x.due_date === today()), "tasks");
    $("#nextExams").innerHTML = rows(upcoming.slice(0, 5), "exams");
};
