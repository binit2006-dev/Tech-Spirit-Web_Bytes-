const BASE_URL = "http://localhost:3000";

// Role selection
document.getElementById("teacherBtn").addEventListener("click", () => {
    showSection("teacher-section");
});

document.getElementById("studentBtn").addEventListener("click", () => {
    showSection("student-section");
});

function showSection(sectionId) {
    document.querySelectorAll("section").forEach(s => s.classList.add("hidden"));
    document.getElementById(sectionId).classList.remove("hidden");
}

// Geolocation helper
function getLocation() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            pos => resolve(pos.coords),
            err => reject(err)
        );
    });
}

// Teacher logic
document.getElementById("teacherForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    document.getElementById("teacherMessage").textContent = "";

    try {
        const coords = await getLocation();
        const name = document.getElementById("tName").value;
        const subject = document.getElementById("tSubject").value;
        const period = document.getElementById("tPeriod").value;

        const response = await fetch(`${BASE_URL}/create-session`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                lat: coords.latitude,
                lng: coords.longitude,
                name,
                subject,
                period
            })
        });

        const data = await response.json();
        if (data.link) {
            document.getElementById("linkIdText").textContent = data.link;
            document.getElementById("teacherResult").classList.remove("hidden");
            document.getElementById("teacherMessage").textContent = "Link generated!";
        } else {
            document.getElementById("teacherMessage").textContent = "Error: " + (data.error || "Unknown error");
        }
    } catch (err) {
        document.getElementById("teacherMessage").textContent = "Failed to create link: " + err.message;
    }
});

// Student logic
let timerInterval;

document.getElementById("startStudent").addEventListener("click", async () => {
    document.getElementById("geoStatus").textContent = "Requesting location...";

    try {
        await getLocation();
        document.getElementById("geoStatus").textContent = "Location verified. Fill the form.";
        document.getElementById("studentPreCheck").classList.add("hidden");
        document.getElementById("studentFormWrapper").classList.remove("hidden");
        startTimer(1200);
    } catch {
        document.getElementById("geoStatus").textContent = "Location access required.";
    }
});

function startTimer(duration) {
    let timeLeft = duration;
    timerInterval = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        document.getElementById("timeLeft").textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;
        if (--timeLeft < 0) {
            clearInterval(timerInterval);
            document.getElementById("studentMessage").textContent = "Time expired. Attendance not marked.";
            document.getElementById("studentFormWrapper").classList.add("hidden");
        }
    }, 1000);
}

document.getElementById("studentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    document.getElementById("studentMessage").textContent = "";
    document.getElementById("studentSuccess").textContent = "";

    const link = document.getElementById("teacherLinkInput").value.trim();
    let sessionCode;
    try {
        const url = new URL(link);
        sessionCode = url.searchParams.get("code");
    } catch {
        document.getElementById("studentMessage").textContent = "Invalid link format.";
        return;
    }

    if (!sessionCode) {
        document.getElementById("studentMessage").textContent = "Invalid link: Missing session code.";
        return;
    }

    try {
        const coords = await getLocation();
        const name = document.getElementById("sName").value;
        const enroll = document.getElementById("sEnroll").value;
        const email = document.getElementById("sEmail").value;
        const type = document.getElementById("attendanceType").value;

        const response = await fetch(`${BASE_URL}/verify-attendance`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sessionCode,
                studentLat: coords.latitude,
                studentLng: coords.longitude,
                name,
                enroll,
                email,
                type
            })
        });

        const data = await response.json();
        if (data.marked) {
            document.getElementById("studentSuccess").textContent = "Attendance marked successfully!";
            clearInterval(timerInterval);
            document.getElementById("studentForm").reset();
            document.getElementById("studentFormWrapper").classList.add("hidden");
        } else {
            document.getElementById("studentMessage").textContent = `Not within range. Distance: ${data.distance} meters.`;
        }
    } catch (err) {
        document.getElementById("studentMessage").textContent = "Error verifying attendance: " + err.message;
    }
});