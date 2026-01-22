# Institution Smart Attendance (Demo)

A simple front-end demo of a **Smart Attendance** system with **Teacher** and **Student** panels.  
It simulates attendance marking using **geolocation (within 10 meters)** and a **20-minute time window**.

> ⚠️ **Note:** This is a demo UI. In a real project, the generated link, teacher location/time, validation, and attendance records must be handled securely on a backend server.

---

## Features

### ✅ Role Selection
- Choose between **Teacher** and **Student** modes.

### 👨‍🏫 Teacher Panel
- Enter:
  - Teacher Name
  - Subject
  - Period
- Click **Generate Link**
- The app captures the teacher’s current location (browser geolocation).
- Shows a generated “link/id” to share with students.

### 👩‍🎓 Student Panel
- Requires user to allow **location permission**
- Rules enforced (as described in UI):
  - Must be **within 10 meters** of the teacher
  - Must complete within **20 minutes**
- Student inputs:
  - Name
  - Enrollment Number
  - Institutional Email
  - Attendance Type (Present/Late)
  - Biometric confirmation checkbox
  - Teacher shared link

---

## Tech Stack

- **HTML** (structure)
- **CSS** (`style.css` for design)
- **JavaScript** (`script.js` for logic + geolocation + timer)

---

## Project Structure

```txt
.
├── index.html
├── style.css
└── script.js
