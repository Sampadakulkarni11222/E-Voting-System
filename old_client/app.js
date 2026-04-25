const API = "http://localhost:3000/api";

// Register
async function register() {
    const res = await fetch(API + "/auth/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: user.value,
            password: pass.value
        })
    });
    if (res.ok) {
        alert("Registered successfully!");
        window.location.href = "index.html"; // Redirect to login page
    } else {
        alert("Registration failed");
    }
}

// Login
async function login() {
    const res = await fetch(API + "/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: user.value,
            password: pass.value
        })
    });

    const data = await res.json();
    if (res.ok) {
        localStorage.setItem("token", data.token);
        alert("Login successful");
        window.location.href = "vote.html"; // Redirect to vote page
    } else {
        alert("Login failed: " + (data.error || "Unknown error"));
    }
}

// Vote
async function vote(id) {
    await fetch(API + "/vote", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({ candidateId: id })
    });

    alert("Vote submitted");
}

// Admin - Add candidate
async function addCandidate() {
    await fetch(API + "/admin/candidate", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ name: cname.value })
    });
}

// Results
async function getResults() {
    const res = await fetch(API + "/admin/results");
    const data = await res.json();

    document.getElementById("results").innerHTML =
        JSON.stringify(data);
}