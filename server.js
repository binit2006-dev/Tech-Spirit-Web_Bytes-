const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let sessions = {};

setInterval(() => {
    const now = Date.now();
    for (const id in sessions) {
        if (now - sessions[id].createdAt > 30 * 60 * 1000) {
            delete sessions[id];
        }
    }
}, 60 * 1000);

app.post('/create-session', (req, res) => {
    console.log('Received POST /create-session:', req.body);
    const { lat, lng, name, subject, period } = req.body;
    if (!lat || !lng) {
        return res.status(400).json({ error: 'Location required' });
    }

    const sessionCode = uuidv4();
    sessions[sessionCode] = {
        teacherLat: lat,
        teacherLng: lng,
        teacherName: name,
        subject,
        period,
        createdAt: Date.now()
    };
    const link = `http://localhost:3000/verify?code=${sessionCode}`;
    console.log(`Session created: ${link}`);
    res.json({ link });
});

app.post('/verify-attendance', (req, res) => {
    console.log('Received POST /verify-attendance:', req.body);
    const { sessionCode, studentLat, studentLng, name, enroll, email, type } = req.body;
    if (!sessionCode || !studentLat || !studentLng) {
        return res.status(400).json({ error: 'Session code and location required' });
    }

    const session = sessions[sessionCode];
    if (!session) {
        return res.status(404).json({ error: 'Invalid or expired session' });
    }

    const distance = getDistance(session.teacherLat, session.teacherLng, studentLat, studentLng);
    const marked = distance <= 10;
    console.log(`Verification: Distance ${distance.toFixed(2)}m, Marked: ${marked}`);

    if (marked) {
        delete sessions[sessionCode];
        res.json({ marked: true, status: 'Attendance marked successfully!' });
    } else {
        res.json({ marked: false, distance: distance.toFixed(2), status: `Out of range (${distance.toFixed(2)}m away). Try again.` });
    }
});

function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

app.get('/verify', (req, res) => {
    const code = req.query.code;
    if (!code) {
        return res.status(400).send('Invalid link');
    }
    res.sendFile(__dirname + '/index.html');
});

app.use((req, res) => {
    console.log(`Unmatched route: ${req.method} ${req.path}`);
    res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});