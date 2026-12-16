const $ = (s) => document.querySelector(s);
let mode = location.hash === "#signup" ? "signup" : "login";

function show() {
    $("#nameBox").hidden = mode !== "signup";
    $("#name").required = mode === "signup";
    $("#submit").textContent = mode === "signup" ? "Sign up" : "Log in";
    $("#error").textContent = "";
    document
        .querySelectorAll(".tabs button")
        .forEach((b) => b.classList.toggle("button", b.dataset.mode === mode));
}

document.querySelectorAll(".tabs button").forEach(
    (b) =>
        (b.onclick = () => {
            mode = b.dataset.mode;
            show();
        }),
);

$("#authForm").onsubmit = async (e) => {
    e.preventDefault();
    $("#submit").disabled = true;
    try {
        let r = await fetch("php/auth.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: mode, ...Object.fromEntries(new FormData(e.target)) }),
        });
        let v = await r.json();
        if (!r.ok) throw Error(v.error);
        location.href = "app.html";
    } catch (err) {
        $("#error").textContent = err.message;
    }
    $("#submit").disabled = false;
};
show();
