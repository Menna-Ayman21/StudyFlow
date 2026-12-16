sections.focus = ["◷", "Focus Timer", "مؤقت التركيز"];

let timerMode = "focus",
    durations = { focus: 25, short: 5, long: 15 },
    remaining = 1500,
    deadline = 0,
    interval = null;

function timeText() {
    return String(Math.floor(remaining / 60)).padStart(2, "0") + ":" + String(remaining % 60).padStart(2, "0");
}
function paintTimer() {
    if ($("#clock")) setText("#clock", timeText());
}

PAGES.focus = function () {
    $(`[data-mode="${timerMode}"]`).classList.add("button");
    setText("#start", interval ? tr("Pause", "إيقاف") : tr("Start", "ابدأ"));
    $("#duration").value = durations[timerMode];
    paintTimer();
};

function stop() {
    clearInterval(interval);
    interval = null;
}
function reset() {
    stop();
    remaining = durations[timerMode] * 60;
    render();
}

document.addEventListener("click", (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mode) {
        timerMode = b.dataset.mode;
        reset();
    }
    switch (b.id) {
        case "reset":
            reset();
            break;
        case "start":
            if (interval) {
                stop();
                render();
            } else {
                if (!remaining) remaining = durations[timerMode] * 60;
                deadline = Date.now() + remaining * 1000;
                interval = setInterval(() => {
                    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
                    paintTimer();
                    if (!remaining) {
                        stop();
                        toast(tr("Session complete!", "انتهت الجلسة!"));
                        if (page === "focus") render();
                    }
                }, 250);
                render();
            }
            break;
    }
});

document.addEventListener("change", (e) => {
    if (e.target.id === "duration") {
        let n = Number(e.target.value);
        if (n >= 1 && n <= 180) {
            durations[timerMode] = Math.round(n);
            reset();
        }
    }
});
