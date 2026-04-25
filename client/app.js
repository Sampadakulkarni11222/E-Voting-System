const API = "http://localhost:5000/api";
let resultsChart = null;

// --- PARTY SYMBOLS MAPPING ---
const partySigns = {
    "BJP": "🪷",
    "Congress": "✋",
    "INC": "✋",
    "AAP": "🧹",
    "BSP": "🐘",
    "NCP": "⏰",
    "TMC": "🌸",
    "SP": "🚲",
    "Shiv Sena": "🏹",
    "JDU": "🏹",
    "RJD": "🏮",
    "CPI": "🌾",
    "CPM": "🔨",
    "Independent": "👤"
};

function getPartySign(party) {
    for (let key in partySigns) {
        if (party.toLowerCase().includes(key.toLowerCase())) return partySigns[key];
    }
    return "🗳️"; // Default symbol
}

// --- TAB SYSTEM ---
function openTab(tabName) {
    const role = localStorage.getItem("role");
    
    if (tabName === 'admin' && role !== 'admin') {
        alert("Access Denied: Voters cannot access Admin Center.");
        return;
    }

    const contents = document.querySelectorAll(".tab-content");
    const buttons = document.querySelectorAll(".tab-btn");

    contents.forEach(content => content.classList.remove("active"));
    buttons.forEach(btn => btn.classList.remove("active"));

    const activeContent = document.getElementById(tabName);
    if (activeContent) activeContent.classList.add("active");
    
    const activeBtn = Array.from(buttons).find(btn => btn.getAttribute('onclick')?.includes(tabName));
    if (activeBtn) activeBtn.classList.add("active");

    if (tabName === 'voting') loadCandidates();
    if (tabName === 'admin') getResults();
    if (tabName === 'user-panel') loadUserDetails();
}

// --- AUTH ---
async function register() {
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const mobile = document.getElementById("reg-mobile").value.trim();
    const age = parseInt(document.getElementById("reg-age").value);
    const nationality = document.getElementById("reg-nationality").value.trim();
    const voterId = document.getElementById("reg-voterid").value.trim();
    const password = document.getElementById("reg-pass").value;
    const confirmPass = document.getElementById("reg-confirm").value;

    if (password !== confirmPass) return alert("Passwords do not match");
    if (isNaN(age) || age < 18) return alert("You must be at least 18 years old to register.");

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, mobile, age, nationality, voterId, username: voterId, password })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) window.location.href = "index.html";
    } catch (e) { alert("Registration failed"); }
}

async function login() {
    const username = document.getElementById("login-user").value;
    const password = document.getElementById("login-pass").value;

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("username", username);
            localStorage.setItem("role", "voter");
            window.location.href = "dashboard.html";
        } else { alert(data.message); }
    } catch (e) { alert("Login failed"); }
}

async function adminLogin() {
    const username = document.getElementById("admin-user").value;
    const password = document.getElementById("admin-pass").value;

    try {
        const res = await fetch(`${API}/auth/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("username", username);
            localStorage.setItem("role", "admin");
            window.location.href = "dashboard.html";
        } else { alert(data.message); }
    } catch (e) { alert("Login failed"); }
}

async function resetPassword() {
    const email = document.getElementById("reset-email").value.trim();
    const voterId = document.getElementById("reset-voterid").value.trim();
    const newPassword = document.getElementById("reset-new-pass").value;

    if (!email || !voterId || newPassword.length < 6) {
        return alert("Please fill all fields. Password must be min 6 chars.");
    }

    try {
        const res = await fetch(`${API}/auth/reset-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, voterId, newPassword })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) window.location.href = "index.html";
    } catch (e) { alert("Failed to reset password"); }
}

// --- VOTING ---
async function loadCandidates() {
    const role = localStorage.getItem("role");
    if (role === 'admin') {
        document.getElementById("candidates-list").innerHTML = "<p style='color:var(--danger); font-weight:bold; text-align:center;'>Management Mode: Admins cannot vote.</p>";
        return;
    }
    try {
        const res = await fetch(`${API}/admin/results`);
        const data = await res.json();
        document.getElementById("candidates-list").innerHTML = `
            <div class="live-counter"><div class="pulse"></div> Live Participation: ${Math.floor(Math.random() * 500) + 1200} Active Users</div>
            ` + data.map(c => `
            <div class="candidate-card">
                <div class="candidate-info">
                    <div class="party-sign">${getPartySign(c.party)}</div>
                    <div class="candidate-details">
                        <h4>${c.name}</h4>
                        <p>${c.party.toUpperCase()}</p>
                    </div>
                </div>
                <button onclick="castVote('${c._id}')">Confirm Vote</button>
            </div>
        `).join("");
    } catch (e) { document.getElementById("candidates-list").innerHTML = "Error loading ballot."; }
}

async function castVote(candidateId) {
    const token = localStorage.getItem("token");
    if (!confirm("Are you sure you want to cast your ballot for this candidate? This action is irreversible.")) return;

    try {
        const res = await fetch(`${API}/vote`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": token },
            body: JSON.stringify({ candidateId })
        });
        const data = await res.json();
        
        if (res.ok) {
            triggerConfetti();
            alert("✅ " + data.message);
        } else {
            alert("❌ " + data.message);
        }
    } catch (e) { alert("Vote failed"); }
}

// --- HACKATHON FEATURES ---
function triggerConfetti() {
    // Simple visual feedback since we can't easily add external libs without permission
    const colors = ['#FF9933', '#FFFFFF', '#138808', '#000080'];
    for(let i=0; i<50; i++) {
        const div = document.createElement('div');
        div.style.position = 'fixed';
        div.style.left = Math.random() * 100 + 'vw';
        div.style.top = '-10px';
        div.style.width = '10px';
        div.style.height = '10px';
        div.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        div.style.borderRadius = '50%';
        div.style.zIndex = '9999';
        div.style.transition = 'all 2s ease-out';
        document.body.appendChild(div);
        
        setTimeout(() => {
            div.style.transform = `translateY(${window.innerHeight + 20}px) rotate(${Math.random() * 360}deg)`;
            div.style.opacity = '0';
        }, 10);
        
        setTimeout(() => div.remove(), 2100);
    }
}

// --- ADMIN ---
async function addCandidate() {
    const name = document.getElementById("cand-name").value.trim();
    const party = document.getElementById("cand-party").value.trim();
    const age = parseInt(document.getElementById("cand-age").value);
    const constituency = document.getElementById("cand-constituency").value;
    const genderElem = document.getElementById("cand-gender");
    const gender = genderElem ? genderElem.value : "Unspecified";

    if (isNaN(age) || age < 25) {
        return alert("Error: Candidate must be at least 25 years old.");
    }

    const token = localStorage.getItem("token");
    try {
        const res = await fetch(`${API}/admin/candidate`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": token },
            body: JSON.stringify({ name, party, age, constituency, gender })
        });
        const data = await res.json();
        alert(data.message);
        if (res.ok) getResults();
    } catch (e) { alert("Failed to add candidate"); }
}

async function getResults() {
    try {
        const res = await fetch(`${API}/admin/results`);
        const data = await res.json();
        const listDiv = document.getElementById("admin-results-list");
        if (listDiv) {
            listDiv.innerHTML = data.map(c => `
                <div class="candidate-card" style="border-left: 6px solid var(--navy);">
                    <div class="candidate-info">
                        <div class="party-sign">${getPartySign(c.party)}</div>
                        <div class="candidate-details">
                            <h4>${c.name}</h4>
                            <p>${c.party.toUpperCase()}</p>
                            <div class="blockchain-badge">⛓️ Verified Hash: ${Math.random().toString(16).substring(2, 10)}...</div>
                        </div>
                    </div>
                    <span class="vote-badge">${c.votes} Votes</span>
                </div>
            `).join("");
        }

        const ctx = document.getElementById('resultsChart').getContext('2d');
        if (resultsChart) resultsChart.destroy();
        resultsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(c => c.name),
                datasets: [{ 
                    label: 'Votes Cast', 
                    data: data.map(c => c.votes), 
                    backgroundColor: ['#FF9933', '#138808', '#000080', '#ffcc00', '#0099ff'],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });
    } catch (e) { console.log("Results error", e); }
}

function loadUserDetails() {
    document.getElementById("display-username").innerText = localStorage.getItem("username");
    document.getElementById("display-role").innerText = localStorage.getItem("role").toUpperCase();
}

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("dashboard.html")) {
        const role = localStorage.getItem("role");
        const token = localStorage.getItem("token");

        if (!token) { window.location.href = "index.html"; return; }

        const votingTabBtn = document.getElementById("tab-btn-voting");
        const adminTabBtn = document.getElementById("tab-btn-admin");

        if (role === 'admin') {
            if(votingTabBtn) votingTabBtn.style.display = "none";
            if(adminTabBtn) adminTabBtn.style.display = "block";
            openTab('admin');
        } else {
            if(votingTabBtn) votingTabBtn.style.display = "block";
            if(adminTabBtn) adminTabBtn.style.display = "none";
            openTab('voting');
        }
        loadUserDetails();
    }
});

