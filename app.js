// Store data in localStorage
const DB = {
    users: 'users',
    currentUser: 'currentUser',
    activities: 'activities',
    quizScores: 'quizScores',
    streaks: 'streaks',
    achievements: 'achievements',
    moods: 'moods',
    todos: 'todos',
    subjectAssessments: 'subjectAssessments',
    chatHistory: 'chatHistory'
};

let currentUser = null;
let currentMood = 'neutral';
// Timer for auto-hide of welcome banner
let welcomeHideTimer = null;

// Motivational messages to rotate
const MOTIVATIONAL_MESSAGES = [
    "Keep going — small steps every day add up! 💪",
    "You're doing great — focus on progress, not perfection! 🌟",
    "Take a short break, then get back stronger! 🔁",
    "One session at a time — you've got this! 🚀",
    "Consistency beats intensity — build the habit! 🔥"
];

// Mood configurations for scheduling
const MOOD_CONFIG = {
    happy: {
        emoji: '😊',
        studyMultiplier: 1.2,
        breakMultiplier: 0.8,
        breakActivities: ['Stretching', 'Light Walk', 'Fresh Air'],
        message: 'You\'re energetic! Let\'s maximize productivity!'
    },
    neutral: {
        emoji: '😐',
        studyMultiplier: 1.0,
        breakMultiplier: 1.0,
        breakActivities: ['Jumping Jacks', 'Meditation', 'Walking', 'Stretching'],
        message: 'Balanced schedule coming up!'
    },
    stressed: {
        emoji: '😰',
        studyMultiplier: 0.8,
        breakMultiplier: 1.5,
        breakActivities: ['Deep Breathing', 'Meditation', 'Yoga', 'Relaxation'],
        message: 'Extra breaks included to reduce stress!'
    },
    tired: {
        emoji: '😴',
        studyMultiplier: 0.6,
        breakMultiplier: 2.0,
        breakActivities: ['Rest', 'Power Nap', 'Stretching', 'Hydration Break'],
        message: 'Light schedule with plenty of rest!'
    }
};

// Achievement badges
const ACHIEVEMENTS = [
    { id: 'first_step', emoji: '👣', name: 'First Step', desc: 'Complete your first activity', points: 5 },
    { id: 'consistent_week', emoji: '📅', name: 'Consistent Week', desc: '7-day streak', points: 50 },
    { id: 'wellness_warrior', emoji: '💪', name: 'Wellness Warrior', desc: '30 hours exercise', points: 100 },
    { id: 'study_master', emoji: '🎓', name: 'Study Master', desc: '100 hours study', points: 100 },
    { id: 'balance_seeker', emoji: '⚖️', name: 'Balance Seeker', desc: 'Equal study & exercise', points: 75 },
    { id: 'quiz_champion', emoji: '🏆', name: 'Quiz Champion', desc: 'Score 90% on quiz', points: 100 },
    { id: 'streak_master', emoji: '🔥', name: 'Streak Master', desc: '30-day streak', points: 200 },
    { id: 'wellness_guru', emoji: '🧘', name: 'Wellness Guru', desc: '50 hours exercise', points: 150 }
];

// Reward tiers
const REWARD_TIERS = [
    { tier: 'bronze', emoji: '🥉', minPoints: 0, maxPoints: 99, benefits: '5% bonus points' },
    { tier: 'silver', emoji: '🥈', minPoints: 100, maxPoints: 249, benefits: '10% bonus points' },
    { tier: 'gold', emoji: '🥇', minPoints: 250, maxPoints: 499, benefits: '15% bonus points' },
    { tier: 'platinum', emoji: '💎', minPoints: 500, maxPoints: Infinity, benefits: '20% bonus points + Special badges' }
];

// ==================== AUTHENTICATION ====================
function handleSignup(event) {
    event.preventDefault();

    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;

    if (password !== confirm) {
        alert('Passwords do not match!');
        return;
    }

    let users = JSON.parse(localStorage.getItem(DB.users)) || [];

    if (users.find(u => u.email === email)) {
        alert('Email already registered!');
        return;
    }

    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString(),
        points: 0,
        quizCompleted: false,
        currentStreak: 0,
        lastActivityDate: null,
        achievements: [],
        currentMood: 'neutral'
    };

    users.push(newUser);
    localStorage.setItem(DB.users, JSON.stringify(users));

    alert('Account created successfully! Please login.');
    document.getElementById('signupForm').reset();
    showPage('login');
}

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    let users = JSON.parse(localStorage.getItem(DB.users)) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert('Invalid email or password!');
        return;
    }

    // welcome/recall: record previous login and update lastLogin
    user.lastLoginPrev = user.lastLogin || null;
    user.lastLogin = new Date().toISOString();
    currentUser = user;
    localStorage.setItem(DB.currentUser, JSON.stringify(user));

    document.getElementById('loginForm').reset();
    updateNavigation();
    loadDashboard();
    // show welcome back recall
    showWelcomeBack();
    showPage('dashboard');
}

function logout() {
    currentUser = null;
    localStorage.removeItem(DB.currentUser);
    updateNavigation();
    showPage('home');
}

function updateNavigation() {
    const isLoggedIn = currentUser !== null;

    document.getElementById('navHome').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('navLogin').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('navSignup').style.display = isLoggedIn ? 'none' : 'block';
    document.getElementById('navDashboard').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navSchedule').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navActivityLog').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navQuiz').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navTodos').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navSubjects').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navChatbot').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navRewards').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navProfile').style.display = isLoggedIn ? 'block' : 'none';
    document.getElementById('navLogout').style.display = isLoggedIn ? 'block' : 'none';
}

function showPage(pageName) {
    if (pageName !== 'home' && pageName !== 'login' && pageName !== 'signup' && !currentUser) {
        alert('Please login first!');
        showPage('login');
        return;
    }

    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    const activePage = document.getElementById(pageName);
    if (activePage) {
        activePage.classList.add('active');
    }

    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    const navMap = {
        'home': 'navHome',
        'login': 'navLogin',
        'signup': 'navSignup',
        'dashboard': 'navDashboard',
        'schedule': 'navSchedule',
        'quiz': 'navQuiz',
        'todos': 'navTodos',
        'subjects': 'navSubjects',
        'chatbot': 'navChatbot',
        'profile': 'navProfile'
    };

    if (navMap[pageName]) {
        const navLink = document.getElementById(navMap[pageName]);
        if (navLink) navLink.classList.add('active');
    }

    // Initialize page-specific content
    if (pageName === 'dashboard') {
        loadDashboard();
    }
    if (pageName === 'schedule') {
        initCalendar();
    }
    if (pageName === 'quiz') {
        initializeQuiz();
    } else if (pageName === 'activitylog') {
        loadActivityLog();
    } else if (pageName === 'todos') {
        loadTodos();
    } else if (pageName === 'subjects') {
        loadSubjectAssessment();
    } else if (pageName === 'chatbot') {
        loadChatbot();
    } else if (pageName === 'profile') {
        loadProfile();
    } else if (pageName === 'rewards') {
        loadRewards();
    }
}

// ==================== MOOD SYSTEM ====================
function selectMood(mood) {
    currentMood = mood;
    document.getElementById('selectedMood').value = mood;

    // Update UI
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-mood="${mood}"]`).classList.add('active');

    // Update current user mood
    currentUser.currentMood = mood;
    updateUserInStorage(currentUser);
}

function getMoodConfig(mood) {
    return MOOD_CONFIG[mood] || MOOD_CONFIG['neutral'];
}

// ==================== SCHEDULE GENERATOR ====================
function generateSchedule(event) {
    event.preventDefault();

    const selectedMood = document.getElementById('selectedMood').value;
    if (!selectedMood) {
        alert('Please select your mood first!');
        return;
    }

    const subjects = document.getElementById('subjects').value.split(',').map(s => s.trim());
    let totalTime = parseInt(document.getElementById('availableTime').value);
    let studyBlockDuration = parseInt(document.getElementById('studyBlockDuration').value);
    let breakDuration = parseInt(document.getElementById('breakDuration').value);

    if (subjects.length === 0 || totalTime === 0) {
        alert('Please fill all fields!');
        return;
    }

    // Apply mood multipliers
    const moodConfig = getMoodConfig(selectedMood);
    studyBlockDuration = Math.floor(studyBlockDuration * moodConfig.studyMultiplier);
    breakDuration = Math.ceil(breakDuration * moodConfig.breakMultiplier);

    const schedule = [];
    let timeSpent = 0;
    let subjectIndex = 0;
    let currentTime = new Date();

    while (timeSpent < totalTime) {
        const subject = subjects[subjectIndex % subjects.length];
        const remainingTime = totalTime - timeSpent;

        // Add study block
        if (remainingTime >= studyBlockDuration) {
            const startTime = new Date(currentTime);
            const endTime = new Date(currentTime.getTime() + studyBlockDuration * 60000);

            schedule.push({
                type: 'study',
                subject: subject,
                startTime: formatTime(startTime),
                endTime: formatTime(endTime),
                duration: studyBlockDuration
            });

            timeSpent += studyBlockDuration;
            currentTime = endTime;
            subjectIndex++;

            // Add break/exercise after study
            if (timeSpent < totalTime && remainingTime - studyBlockDuration >= breakDuration) {
                const breakStart = new Date(currentTime);
                const breakEnd = new Date(breakStart.getTime() + breakDuration * 60000);

                const moodConfig = getMoodConfig(selectedMood);
                const breakActivities = moodConfig.breakActivities.map(a => `${breakDuration} mins ${a}`);
                const activity = breakActivities[Math.floor(Math.random() * breakActivities.length)];

                schedule.push({
                    type: 'break',
                    subject: activity,
                    startTime: formatTime(breakStart),
                    endTime: formatTime(breakEnd),
                    duration: breakDuration
                });

                timeSpent += breakDuration;
                currentTime = breakEnd;
            }
        } else {
            break;
        }
    }

    displaySchedule(schedule);
}

function displaySchedule(schedule) {
    const output = document.getElementById('scheduleOutput');
    const moodConfig = getMoodConfig(currentMood);

    let html = `<div class="schedule-info" style="background: #ede9fe; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; border-left: 4px solid var(--primary-color);">
        <strong>${moodConfig.emoji} ${moodConfig.message}</strong>
    </div>`;

    html += '<div class="schedule-items">';

    schedule.forEach((item, index) => {
        const icon = item.type === 'study' ? '📚' : '💪';
        const className = item.type;

        html += `
            <div class="schedule-item ${className}">
                <div>
                    <div class="schedule-time">${item.startTime} - ${item.endTime}</div>
                    <div class="schedule-activity">${icon} ${item.subject}</div>
                </div>
                <div class="schedule-duration">${item.duration} min</div>
            </div>
        `;
    });

    html += '</div>';
    html += `
        <button class="btn btn-primary" style="margin-top: 1rem; width: 100%;" onclick="saveSchedule()">
            Save & Start Schedule
        </button>
    `;

    output.innerHTML = html;
    window.currentSchedule = schedule;
}

function saveSchedule() {
    if (!window.currentSchedule) {
        alert('Generate a schedule first!');
        return;
    }

    const scheduleData = {
        date: new Date().toISOString().split('T')[0],
        schedule: window.currentSchedule,
        userId: currentUser.id,
        createdAt: new Date().toISOString()
    };

    alert('Schedule saved! Start following it now.');
    loadActivitySection();
}

function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

// ==================== CALENDAR: CANCEL DAYS ====================
let _calendarMonth = null;
let _calendarYear = null;

function getCancelledKey() {
    const uid = currentUser && currentUser.id ? currentUser.id : 'guest';
    return `cancelledDays_${uid}`;
}

function loadCancelledDays() {
    try {
        const raw = localStorage.getItem(getCancelledKey()) || '[]';
        return JSON.parse(raw);
    } catch (e) {
        return [];
    }
}

function saveCancelledDays(arr) {
    localStorage.setItem(getCancelledKey(), JSON.stringify(arr));
}

function renderCalendar(month, year) {
    const calendarEl = document.getElementById('calendar');
    const titleEl = document.getElementById('calendarTitle');
    if (!calendarEl || !titleEl) return;

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    titleEl.textContent = `${monthNames[month]} ${year}`;

    calendarEl.innerHTML = '';

    // Weekday headers
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    weekdays.forEach(w => {
        const wEl = document.createElement('div');
        wEl.className = 'weekday';
        wEl.textContent = w;
        calendarEl.appendChild(wEl);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // leading blanks
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement('div');
        blank.className = 'day empty';
        calendarEl.appendChild(blank);
    }

    const cancelled = new Set(loadCancelledDays());

    for (let d = 1; d <= daysInMonth; d++) {
        const dt = new Date(year, month, d);
        const dayEl = document.createElement('div');
        dayEl.className = 'day';

        const dateNum = document.createElement('div');
        dateNum.className = 'dateNum';
        dateNum.textContent = d;
        dayEl.appendChild(dateNum);

        const iso = dt.toISOString().split('T')[0];

        if (cancelled.has(iso)) {
            dayEl.classList.add('cancelled');
        }

        // mark today
        const today = new Date();
        if (today.toISOString().split('T')[0] === iso) {
            dayEl.style.border = '2px solid rgba(99,102,241,0.15)';
        }

        dayEl.onclick = () => toggleCancelDay(iso);

        calendarEl.appendChild(dayEl);
    }
}

function prevCalendarMonth() {
    if (_calendarMonth === null || _calendarYear === null) initCalendar();
    _calendarMonth -= 1;
    if (_calendarMonth < 0) {
        _calendarMonth = 11;
        _calendarYear -= 1;
    }
    renderCalendar(_calendarMonth, _calendarYear);
}

function nextCalendarMonth() {
    if (_calendarMonth === null || _calendarYear === null) initCalendar();
    _calendarMonth += 1;
    if (_calendarMonth > 11) {
        _calendarMonth = 0;
        _calendarYear += 1;
    }
    renderCalendar(_calendarMonth, _calendarYear);
}

function toggleCancelDay(isoDate) {
    if (!currentUser) { alert('Please login to manage cancelled days'); return; }
    const arr = loadCancelledDays();
    const idx = arr.indexOf(isoDate);
    if (idx >= 0) {
        arr.splice(idx, 1);
    } else {
        arr.push(isoDate);
    }
    saveCancelledDays(arr);
    renderCalendar(_calendarMonth, _calendarYear);
}

function clearCancelledDays() {
    if (!currentUser) { alert('Please login to manage cancelled days'); return; }
    if (!confirm('Clear all cancelled days for your account?')) return;
    saveCancelledDays([]);
    renderCalendar(_calendarMonth, _calendarYear);
}

function exportCancelledDays() {
    if (!currentUser) { alert('Please login to export cancelled days'); return; }
    const arr = loadCancelledDays();
    const dataStr = JSON.stringify({ userId: currentUser.id, cancelled: arr }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cancelled-days-${currentUser.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function initCalendar() {
    if (!document.getElementById('calendar')) return;
    const now = new Date();
    _calendarMonth = now.getMonth();
    _calendarYear = now.getFullYear();
    renderCalendar(_calendarMonth, _calendarYear);
}

// Expose functions to global scope (used from HTML)
window.prevCalendarMonth = prevCalendarMonth;
window.nextCalendarMonth = nextCalendarMonth;
window.clearCancelledDays = clearCancelledDays;
window.exportCancelledDays = exportCancelledDays;


// ==================== ACTIVITY LOG ====================
function logActivity(event) {
    event.preventDefault();

    const type = document.getElementById('activityType').value;
    const subject = document.getElementById('activitySubject').value;
    const duration = parseInt(document.getElementById('activityDuration').value);
    const date = document.getElementById('activityDate').value;

    if (!type || !subject || !duration || !date) {
        alert('Please fill all fields!');
        return;
    }

    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];

    const activity = {
        id: Date.now(),
        userId: currentUser.id,
        type: type,
        subject: subject,
        duration: duration,
        date: date,
        createdAt: new Date().toISOString()
    };

    activities.push(activity);
    localStorage.setItem(DB.activities, JSON.stringify(activities));

    // Add points for logging activity
    currentUser.points = (currentUser.points || 0) + 10;

    // Update streak
    updateStreak(date);

    // Check for burnout
    checkBurnoutAlert(activities);

    // Check for achievements
    checkAchievements(activities);

    updateUserInStorage(currentUser);

    document.getElementById('activityForm').reset();
    alert('Activity logged successfully! +10 points');

    loadActivityLog();
    // refresh dashboard to reflect new points / stats immediately
    loadDashboard();
}

function loadActivityLog() {
    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
    activities = activities.filter(a => a.userId === currentUser.id);

    // Sort by date descending
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const container = document.getElementById('activityListContainer');
    let html = '';

    if (activities.length === 0) {
        html = '<p style="color: #6b7280; text-align: center;">No activities logged yet. Start logging your activities!</p>';
    } else {
        activities.forEach(activity => {
            const icon = activity.type === 'study' ? '📚' : activity.type === 'exercise' ? '🏃' : '😌';
            html += `
                <div class="activity-item">
                    <div class="activity-item-info">
                        <div class="activity-item-title">${icon} ${activity.subject}</div>
                        <div class="activity-item-time">${new Date(activity.date).toLocaleDateString()}</div>
                    </div>
                    <div class="activity-item-duration">${activity.duration} min</div>
                </div>
            `;
        });
    }

    container.innerHTML = html;
}

// ==================== SUBJECT ASSESSMENT (NCERT) ====================
const SUBJECTS = [
    { id: 'math', name: 'Mathematics', emoji: '🔢' },
    { id: 'physics', name: 'Physics', emoji: '⚛️' },
    { id: 'chemistry', name: 'Chemistry', emoji: '🧪' },
    { id: 'biology', name: 'Biology', emoji: '🧬' },
    { id: 'english', name: 'English', emoji: '📖' }
];

const SUBJECT_TESTS = {
    math: [{
            question: 'What is the value of π (pi) approximately?',
            options: ['2.14', '3.14', '4.14', '5.14'],
            correct: 1
        },
        {
            question: 'If 2x + 5 = 13, what is the value of x?',
            options: ['2', '3', '4', '5'],
            correct: 2
        },
        {
            question: 'What is the formula for the area of a circle?',
            options: ['πr', '2πr', 'πr²', '2πr²'],
            correct: 2
        },
        {
            question: 'What is the sum of angles in a triangle?',
            options: ['90°', '180°', '270°', '360°'],
            correct: 1
        },
        {
            question: 'What is 12% of 50?',
            options: ['4', '6', '8', '10'],
            correct: 1
        }
    ],
    physics: [{
            question: 'What is the SI unit of force?',
            options: ['Dyne', 'Newton', 'Joule', 'Watt'],
            correct: 1
        },
        {
            question: 'Newton\'s first law of motion states that an object will remain at rest unless acted upon by an external force. This is also known as?',
            options: ['Inertia', 'Momentum', 'Acceleration', 'Velocity'],
            correct: 0
        },
        {
            question: 'What is the speed of light in vacuum?',
            options: ['2 × 10⁸ m/s', '3 × 10⁸ m/s', '4 × 10⁸ m/s', '5 × 10⁸ m/s'],
            correct: 1
        },
        {
            question: 'What is the SI unit of electric current?',
            options: ['Coulomb', 'Ampere', 'Volt', 'Ohm'],
            correct: 1
        },
        {
            question: 'Pressure is defined as force per unit what?',
            options: ['Volume', 'Length', 'Area', 'Time'],
            correct: 2
        }
    ],
    chemistry: [{
            question: 'What is the atomic number of Carbon?',
            options: ['4', '6', '8', '12'],
            correct: 1
        },
        {
            question: 'What is the chemical formula for table salt?',
            options: ['NaCl', 'KCl', 'CaCl₂', 'MgCl₂'],
            correct: 0
        },
        {
            question: 'What is the pH of pure water at 25°C?',
            options: ['5', '6', '7', '8'],
            correct: 2
        },
        {
            question: 'Which gas is essential for combustion?',
            options: ['Nitrogen', 'Oxygen', 'Hydrogen', 'Carbon dioxide'],
            correct: 1
        },
        {
            question: 'What is the number of electrons in a neutral Oxygen atom?',
            options: ['6', '8', '10', '16'],
            correct: 1
        }
    ],
    biology: [{
            question: 'What is the basic unit of life?',
            options: ['Atom', 'Molecule', 'Cell', 'Tissue'],
            correct: 2
        },
        {
            question: 'How many chambers does a human heart have?',
            options: ['2', '3', '4', '6'],
            correct: 2
        },
        {
            question: 'Which organelle is known as the powerhouse of the cell?',
            options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'],
            correct: 1
        },
        {
            question: 'What is the process by which plants make their own food?',
            options: ['Respiration', 'Fermentation', 'Photosynthesis', 'Digestion'],
            correct: 2
        },
        {
            question: 'How many bones does a human adult have?',
            options: ['186', '206', '226', '246'],
            correct: 1
        }
    ],
    english: [{
            question: 'What is the plural of "child"?',
            options: ['Childs', 'Children', 'Childes', 'Childern'],
            correct: 1
        },
        {
            question: 'Which part of speech is the word "quickly"?',
            options: ['Noun', 'Verb', 'Adjective', 'Adverb'],
            correct: 3
        },
        {
            question: 'What is a synonym for "big"?',
            options: ['Small', 'Tiny', 'Large', 'Short'],
            correct: 2
        },
        {
            question: 'Which of the following is a compound sentence?',
            options: ['She is smart.', 'She is smart and kind.', 'The smart girl.', 'Being smart is good.'],
            correct: 1
        },
        {
            question: 'What is the past tense of "run"?',
            options: ['Runs', 'Ran', 'Running', 'Run'],
            correct: 1
        }
    ]
};

function loadSubjectAssessment() {
    if (!currentUser) {
        document.getElementById('subjectsContent').innerHTML = '<p>Please login first.</p>';
        return;
    }
    const container = document.getElementById('subjectsContent');

    // Check if user has already taken tests
    let assessments = JSON.parse(localStorage.getItem(DB.subjectAssessments)) || [];
    let userAssessments = assessments.filter(a => a.userId === currentUser.id);

    if (userAssessments.length === 0) {
        // Show subject selection
        displaySubjectSelection(container);
    } else {
        // Show results
        displayAssessmentResults(container, userAssessments);
    }
}

// Small helper: toggle visibility of password fields
function togglePassword(fieldId) {
    const el = document.getElementById(fieldId);
    if (!el) return;
    if (el.type === 'password') el.type = 'text';
    else el.type = 'password';
}

window.togglePassword = togglePassword;

function displaySubjectSelection(container) {
    if (!container) {
        console.error('Container not found');
        return;
    }
    let html = `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1.5rem; margin-top: 2rem;">`;

    SUBJECTS.forEach(subject => {
        html += `<div style="padding: 1.5rem; border-radius: 8px; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1); text-align: center; cursor: pointer; transition: all 0.3s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 6px 16px rgba(0,0,0,0.15)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)';">
            <div style="font-size: 3rem; margin-bottom: 0.5rem;">${subject.emoji}</div>
            <div style="font-size: 1.2rem; font-weight: 600; margin-bottom: 0.5rem;">${subject.name}</div>
            <button class="btn btn-primary" onclick="startSubjectTest('${subject.id}')">Take Test</button>
        </div>`;
    });

    html += `</div>`;
    container.innerHTML = html;
}

function startSubjectTest(subjectId) {
    const subject = SUBJECTS.find(s => s.id === subjectId);
    const tests = SUBJECT_TESTS[subjectId];

    const container = document.getElementById('subjectsContent');
    window.currentSubjectTest = { subjectId, subject, tests, currentQuestion: 0, answers: [] };

    let html = `<div style="max-width: 600px; margin: 2rem auto; background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.1);">
        <div style="margin-bottom: 1.5rem;">
            <div style="text-align: center; font-size: 2rem; margin-bottom: 0.5rem;">${subject.emoji}</div>
            <div style="text-align: center; font-size: 1.5rem; font-weight: 600; margin-bottom: 0.5rem;">${subject.name}</div>
            <div style="text-align: center; color: #6b7280; margin-bottom: 1rem;">Quick Assessment Test</div>
            <div style="background: #f0f4ff; border-radius: 6px; height: 8px; overflow: hidden;">
                <div id="subjectProgressFill" style="width: 0%; height: 100%; background: #667eea; transition: width 0.3s;"></div>
            </div>
            <div id="subjectProgressText" style="text-align: center; font-size: 0.9rem; color: #6b7280; margin-top: 0.5rem;">Question 1 of ${tests.length}</div>
        </div>
        <form id="subjectTestForm" onsubmit="submitSubjectTest(event)">
            <div id="subjectQuestionContainer"></div>
            <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                <button type="button" class="btn btn-secondary" id="subjectPrevBtn" onclick="previousSubjectQuestion()" style="display: none;">Previous</button>
                <button type="button" class="btn btn-primary" id="subjectNextBtn" onclick="nextSubjectQuestion()">Next</button>
                <button type="submit" class="btn btn-success" id="subjectSubmitBtn" style="display: none;">Submit Test</button>
            </div>
        </form>
    </div>`;

    container.innerHTML = html;
    displaySubjectQuestion(0);
}

function displaySubjectQuestion(index) {
    const test = window.currentSubjectTest;
    const question = test.tests[index];
    const container = document.getElementById('subjectQuestionContainer');

    let html = `<div style="margin-bottom: 1.5rem;">
        <div style="font-size: 1.1rem; font-weight: 600; margin-bottom: 1rem;">${question.question}</div>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">`;

    question.options.forEach((option, i) => {
        const isSelected = test.answers[index] === i;
        html += `<label style="padding: 0.75rem; border: 2px ${isSelected ? 'solid #667eea' : 'solid #e5e7eb'}; border-radius: 6px; background: ${isSelected ? '#f0f4ff' : '#fff'}; cursor: pointer; transition: all 0.2s;">
            <input type="radio" name="subjectQ${index}" value="${i}" ${isSelected ? 'checked' : ''} onchange="window.currentSubjectTest.answers[${index}] = ${i}; displaySubjectQuestion(${index});" style="cursor: pointer; margin-right: 0.5rem;">
            ${option}
        </label>`;
    });

    html += `</div></div>`;
    container.innerHTML = html;

    // Update progress
    const progress = ((index + 1) / test.tests.length) * 100;
    document.getElementById('subjectProgressFill').style.width = progress + '%';
    document.getElementById('subjectProgressText').textContent = `Question ${index + 1} of ${test.tests.length}`;

    // Update buttons
    document.getElementById('subjectPrevBtn').style.display = index === 0 ? 'none' : 'block';
    document.getElementById('subjectNextBtn').style.display = index === test.tests.length - 1 ? 'none' : 'block';
    document.getElementById('subjectSubmitBtn').style.display = index === test.tests.length - 1 ? 'block' : 'none';
}

function nextSubjectQuestion() {
    const test = window.currentSubjectTest;
    if (test.currentQuestion < test.tests.length - 1) {
        test.currentQuestion++;
        displaySubjectQuestion(test.currentQuestion);
    }
}

function previousSubjectQuestion() {
    const test = window.currentSubjectTest;
    if (test.currentQuestion > 0) {
        test.currentQuestion--;
        displaySubjectQuestion(test.currentQuestion);
    }
}

function submitSubjectTest(event) {
    event.preventDefault();
    const test = window.currentSubjectTest;

    // Calculate score
    let score = 0;
    test.tests.forEach((q, i) => {
        if (test.answers[i] === q.correct) score++;
    });

    const percentage = Math.round((score / test.tests.length) * 100);
    let classification = percentage < 60 ? 'weak' : percentage < 80 ? 'normal' : 'strong';

    // Save assessment
    let assessments = JSON.parse(localStorage.getItem(DB.subjectAssessments)) || [];
    assessments.push({
        userId: currentUser.id,
        subjectId: test.subjectId,
        subjectName: test.subject.name,
        score: percentage,
        classification: classification,
        correctAnswers: score,
        totalQuestions: test.tests.length,
        completedAt: new Date().toISOString()
    });

    localStorage.setItem(DB.subjectAssessments, JSON.stringify(assessments));

    // Award points based on performance
    let pointsEarned = 0;
    if (percentage >= 80) pointsEarned = 30;
    else if (percentage >= 60) pointsEarned = 20;
    else pointsEarned = 10;

    currentUser.points = (currentUser.points || 0) + pointsEarned;
    updateUserInStorage(currentUser);

    // Display results and reload
    displayAssessmentResults(document.getElementById('subjectsContent'), assessments.filter(a => a.userId === currentUser.id));
    loadDashboard();
    alert(`Assessment Complete! ${percentage}% score - Classification: ${classification}\n+${pointsEarned} points earned!`);
}

function displayAssessmentResults(container, userAssessments) {
    const classificationEmoji = {
        weak: '📉',
        normal: '📊',
        strong: '📈'
    };

    const classificationColor = {
        weak: '#ef4444',
        normal: '#f59e0b',
        strong: '#10b981'
    };

    const studyRecommendation = {
        weak: { time: '40-50%', focus: 'Priority Focus', tips: ['Practice daily problems', 'Use practice papers', 'Join doubt sessions', 'Create formula cards'] },
        normal: { time: '30-35%', focus: 'Regular Review', tips: ['Solve practice questions', 'Take weekly tests', 'Review concepts weekly', 'Maintain consistency'] },
        strong: { time: '15-20%', focus: 'Maintenance', tips: ['Solve advanced problems', 'Help peers', 'Explore extensions', 'Maintain what you know'] }
    };

    let html = `<div style="margin-top: 2rem;">`;

    // Overall Statistics
    const weakCount = userAssessments.filter(a => a.classification === 'weak').length;
    const normalCount = userAssessments.filter(a => a.classification === 'normal').length;
    const strongCount = userAssessments.filter(a => a.classification === 'strong').length;
    const avgScore = Math.round(userAssessments.reduce((sum, a) => sum + a.score, 0) / userAssessments.length);

    html += `<div style="background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%); padding: 1.5rem; border-radius: 8px; border-left: 4px solid #667eea; margin-bottom: 2rem;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; text-align: center;">
            <div>
                <div style="font-size: 1.8rem; font-weight: 700; color: #667eea;">${avgScore}%</div>
                <div style="color: #6b7280; font-size: 0.9rem;">Average Score</div>
            </div>
            <div>
                <div style="font-size: 1.8rem; font-weight: 700; color: #ef4444;">${weakCount}</div>
                <div style="color: #6b7280; font-size: 0.9rem;">Weak Subjects</div>
            </div>
            <div>
                <div style="font-size: 1.8rem; font-weight: 700; color: #f59e0b;">${normalCount}</div>
                <div style="color: #6b7280; font-size: 0.9rem;">Normal Subjects</div>
            </div>
            <div>
                <div style="font-size: 1.8rem; font-weight: 700; color: #10b981;">${strongCount}</div>
                <div style="color: #6b7280; font-size: 0.9rem;">Strong Subjects</div>
            </div>
        </div>
    </div>`;

    // Subject Cards with Recommendations
    html += `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;">`;

    userAssessments.forEach(assessment => {
                const emoji = classificationEmoji[assessment.classification];
                const color = classificationColor[assessment.classification];
                const recommendation = studyRecommendation[assessment.classification];

                html += `<div style="padding: 1.5rem; border-radius: 8px; border-left: 4px solid ${color}; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <div style="font-size: 2rem;">${SUBJECTS.find(s => s.id === assessment.subjectId).emoji}</div>
                <div style="font-size: 1.5rem;">${emoji}</div>
            </div>
            <div style="font-weight: 600; margin-bottom: 0.5rem; font-size: 1.1rem;">${assessment.subjectName}</div>
            <div style="color: ${color}; font-size: 2.2rem; font-weight: 700; margin-bottom: 0.5rem;">${assessment.score}%</div>
            <div style="color: #6b7280; font-size: 0.85rem; margin-bottom: 1rem;">${assessment.correctAnswers}/${assessment.totalQuestions} questions correct</div>
            <div style="background: ${color}; color: white; padding: 0.5rem 0.75rem; border-radius: 4px; text-align: center; font-weight: 600; text-transform: capitalize; margin-bottom: 1rem;">${assessment.classification} - ${emoji}</div>
            
            <div style="background: #f9fafb; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
                <div style="font-weight: 600; color: #374151; margin-bottom: 0.5rem;">📚 Recommended Study Time</div>
                <div style="color: ${color}; font-weight: 700; font-size: 1.1rem;">${recommendation.time} of total study</div>
                <div style="color: #6b7280; font-size: 0.85rem; margin-top: 0.25rem;">Focus: ${recommendation.focus}</div>
            </div>

            <div style="background: #f9fafb; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
                <div style="font-weight: 600; color: #374151; margin-bottom: 0.5rem;">💡 Recommended Actions</div>
                <ul style="list-style: none; padding: 0; margin: 0;">
                    ${recommendation.tips.map(tip => `<li style="color: #6b7280; font-size: 0.85rem; padding: 0.25rem 0; display: flex; gap: 0.5rem;"><span>✓</span><span>${tip}</span></li>`).join('')}
                </ul>
            </div>

            <button class="btn btn-primary" onclick="startSubjectTest('${assessment.subjectId}')" style="width: 100%; padding: 0.6rem; margin-bottom: 0.5rem;">Retake Test</button>
            <button class="btn btn-secondary" onclick="showPage('schedule')" style="width: 100%; padding: 0.6rem;">Update Schedule</button>
        </div>`;
    });

    html += `</div>
        <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: center;">
            <button class="btn btn-secondary" onclick="resetAllSubjectTests()">Reset All Tests</button>
            <button class="btn btn-primary" onclick="displayStudyAllocation(generateStudyAllocation())">View Study Plan</button>
        </div>
    </div>`;

    container.innerHTML = html;
}

function resetSubjectTest() {
    let assessments = JSON.parse(localStorage.getItem(DB.subjectAssessments)) || [];
    assessments = assessments.filter(a => a.userId !== currentUser.id);
    localStorage.setItem(DB.subjectAssessments, JSON.stringify(assessments));
    loadSubjectAssessment();
}

function resetAllSubjectTests() {
    if (!confirm('Are you sure? This will reset all your subject assessments.')) return;
    resetSubjectTest();
}

// ==================== STUDY TIME ALLOCATION RECOMMENDATION ====================
function generateStudyAllocation() {
    let assessments = JSON.parse(localStorage.getItem(DB.subjectAssessments)) || [];
    let userAssessments = assessments.filter(a => a.userId === currentUser.id);

    if (userAssessments.length === 0) {
        return null;
    }

    // Categorize subjects
    const weakSubjects = userAssessments.filter(a => a.classification === 'weak');
    const normalSubjects = userAssessments.filter(a => a.classification === 'normal');
    const strongSubjects = userAssessments.filter(a => a.classification === 'strong');

    // Calculate allocation based on classifications
    const allocation = {};
    
    weakSubjects.forEach(subject => {
        allocation[subject.subjectName] = {
            classification: 'weak',
            percentage: 40 + Math.round((100 - subject.score) / 10), // More time for lower scores
            emoji: '📉',
            color: '#ef4444',
            priority: 'HIGH',
            tips: 'Focus on fundamentals and practice problems daily'
        };
    });

    normalSubjects.forEach(subject => {
        allocation[subject.subjectName] = {
            classification: 'normal',
            percentage: 30,
            emoji: '📊',
            color: '#f59e0b',
            priority: 'MEDIUM',
            tips: 'Regular practice and weekly revision recommended'
        };
    });

    strongSubjects.forEach(subject => {
        allocation[subject.subjectName] = {
            classification: 'strong',
            percentage: 15,
            emoji: '📈',
            color: '#10b981',
            priority: 'LOW',
            tips: 'Maintenance focus - solve challenging problems'
        };
    });

    return allocation;
}

function displayStudyAllocation(allocation) {
    if (!allocation) {
        alert('Take subject assessments first to see personalized study allocation!');
        return;
    }

    const allocationArray = Object.entries(allocation);
    const totalPercentage = allocationArray.reduce((sum, [, data]) => sum + data.percentage, 0);

    let html = `<div style="background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h3 style="color: #059669; margin-bottom: 1rem;">📋 Personalized Study Time Allocation</h3>
        
        <div style="background: #f9fafb; padding: 1rem; border-radius: 6px; margin-bottom: 1.5rem;">
            <p style="color: #6b7280; margin: 0;">Based on your assessment results, here's your optimal study distribution for the next week:</p>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; margin-bottom: 2rem;">
            <div>
                ${allocationArray.map(([subject, data]) => {
                    const width = (data.percentage / totalPercentage) * 100;
                    return `
                        <div style="margin-bottom: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <div style="font-weight: 600; color: #374151;">${data.emoji} ${subject}</div>
                                <div style="color: ${data.color}; font-weight: 700;">${data.percentage}%</div>
                            </div>
                            <div style="background: #e5e7eb; border-radius: 6px; height: 12px; overflow: hidden;">
                                <div style="width: ${width}%; height: 100%; background: ${data.color}; transition: width 0.3s;"></div>
                            </div>
                            <div style="font-size: 0.8rem; color: #6b7280; margin-top: 0.25rem;">
                                Priority: <span style="color: ${data.color}; font-weight: 600;">${data.priority}</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div>
                <div style="background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%); padding: 1rem; border-radius: 8px; border-left: 4px solid #667eea;">
                    <div style="font-weight: 600; color: #374151; margin-bottom: 0.75rem;">💡 Quick Tips</div>
                    ${allocationArray.map(([subject, data]) => {
                        return `
                            <div style="font-size: 0.85rem; color: #6b7280; margin-bottom: 0.5rem;">
                                <strong style="color: ${data.color};">${subject}:</strong> ${data.tips}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>

        <div style="background: #f0fdf4; padding: 1rem; border-radius: 6px; border-left: 4px solid #10b981; margin-bottom: 1rem;">
            <div style="font-weight: 600; color: #065f46; margin-bottom: 0.5rem;">✅ Next Steps</div>
            <ol style="margin: 0; padding-left: 1.5rem; color: #6b7280; font-size: 0.9rem;">
                <li style="margin-bottom: 0.35rem;">Go to the Schedule Generator and enter your total available study time</li>
                <li style="margin-bottom: 0.35rem;">Add the weak subjects first (${weakSubjects.length > 0 ? weakSubjects.map(s => s.subjectName).join(', ') : 'None yet'})</li>
                <li style="margin-bottom: 0.35rem;">Create a personalized schedule based on your mood</li>
                <li>Log your activities and track your improvement in weekly tests</li>
            </ol>
        </div>

        <button class="btn btn-primary" onclick="showPage('schedule')" style="width: 100%; padding: 0.75rem; font-weight: 600;">Create Schedule Based on This</button>
    </div>`;

    // Show in a modal or dedicated section
    const modal = document.createElement('div');
    modal.id = 'allocationModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 1rem;
    `;
    modal.innerHTML = `<div style="background: white; border-radius: 12px; max-width: 800px; width: 100%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 50px rgba(0,0,0,0.3);">
        <div style="padding: 1rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: white;">
            <h2 style="margin: 0; color: #059669;">Study Time Allocation Plan</h2>
            <button onclick="document.getElementById('allocationModal').remove()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #6b7280;">✕</button>
        </div>
        <div style="padding: 1.5rem;">
            ${html}
        </div>
    </div>`;
    document.body.appendChild(modal);
}
function loadActivitySection() {
    showPage('activitylog');
}

// ==================== STREAK SYSTEM ====================
function updateStreak(activityDate) {
    if (!currentUser.lastActivityDate) {
        currentUser.currentStreak = 1;
        currentUser.lastActivityDate = activityDate;
        updateUserInStorage(currentUser);
        return;
    }

    const lastDate = new Date(currentUser.lastActivityDate);
    const today = new Date(activityDate);
    const dayDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));

    if (dayDiff === 1) {
        currentUser.currentStreak = (currentUser.currentStreak || 0) + 1;
    } else if (dayDiff > 1) {
        currentUser.currentStreak = 1;
    }

    currentUser.lastActivityDate = activityDate;
    updateUserInStorage(currentUser);
}

// ==================== BURNOUT DETECTION ====================
function checkBurnoutAlert(activities) {
    const userActivities = activities.filter(a => a.userId === currentUser.id);
    
    const studyTime = userActivities.filter(a => a.type === 'study').reduce((sum, a) => sum + a.duration, 0);
    const wellnessTime = userActivities.filter(a => a.type === 'exercise' || a.type === 'break').reduce((sum, a) => sum + a.duration, 0);
    
    if (studyTime >= 180 && wellnessTime < 30) {
        currentUser.burnoutAlert = true;
        showBurnoutAlert();
    } else {
        currentUser.burnoutAlert = false;
        const alertDiv = document.getElementById('burnoutAlert');
        if (alertDiv) alertDiv.style.display = 'none';
    }
    
    updateUserInStorage(currentUser);
}

function showBurnoutAlert() {
    const alertDiv = document.getElementById('burnoutAlert');
    if (alertDiv) {
        alertDiv.style.display = 'block';
    }
}

function dismissBurnout() {
    currentUser.burnoutAlert = false;
    updateUserInStorage(currentUser);
    const alertDiv = document.getElementById('burnoutAlert');
    if (alertDiv) alertDiv.style.display = 'none';
}

// ==================== OVERLOAD NOTIFICATION ====================
// Computes if the user is overloaded and shows a small panel or badge
function computeOverloadStatus() {
    if (!currentUser) return { overloaded: false, studyTime: 0, wellnessTime: 0 };
    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
    activities = activities.filter(a => a.userId === currentUser.id);

    // Calculate today's totals
    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(a => a.date === today);
    const studyTime = todayActivities.filter(a => a.type === 'study').reduce((s, a) => s + a.duration, 0);
    const wellnessTime = todayActivities.filter(a => a.type === 'exercise' || a.type === 'break').reduce((s, a) => s + a.duration, 0);

    // Overload rules: study >= 180 minutes OR study > 120 and wellness < 20
    const overloaded = (studyTime >= 180) || (studyTime > 120 && wellnessTime < 20);
    return { overloaded, studyTime, wellnessTime };
}

function updateOverloadBadge() {
    const badge = document.getElementById('overloadBadge');
    if (!badge) return;
    const status = computeOverloadStatus();
    if (status.overloaded) {
        badge.style.display = 'inline-flex';
        badge.textContent = '!';
    } else {
        badge.style.display = 'none';
    }
}

function showOverloadPanel(message) {
    // create or update panel
    let panel = document.getElementById('overloadPanel');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'overloadPanel';
        panel.className = 'overload-panel';
        document.body.appendChild(panel);
    }
    const status = computeOverloadStatus();
    panel.innerHTML = `
        <h4>⚠️ Overload Warning</h4>
        <p>${message || (status.overloaded ? 'You appear overloaded today.' : 'You look fine — keep going!')}</p>
        <p><strong>Study time:</strong> ${status.studyTime} min · <strong>Wellness:</strong> ${status.wellnessTime} min</p>
        <div class="actions">
            <button class="btn btn-secondary" onclick="document.getElementById('overloadPanel').remove();">Close</button>
            <button class="btn btn-primary" onclick="suggestBreaks()">Take break now</button>
        </div>
    `;
}

function checkOverload(showPanel) {
    const status = computeOverloadStatus();
    updateOverloadBadge();
    if (showPanel) {
        if (status.overloaded) {
            showOverloadPanel();
        } else {
            showOverloadPanel('No overload detected — good balance today!');
        }
    }
}

function suggestBreaks() {
    // Log a short break suggestion activity (not persisted as activity, just UI)
    showOverloadPanel('Suggested: 10–15 min walk, 5 min stretching, hydrate.');
}

// Update badge on load and whenever dashboard loads
window.checkOverload = checkOverload;


// ==================== ACHIEVEMENTS ====================
function checkAchievements(activities) {
    const userActivities = activities.filter(a => a.userId === currentUser.id);
    
    if (!currentUser.achievements) {
        currentUser.achievements = [];
    }

    // First Step - Complete 1st activity
    if (userActivities.length === 1 && !currentUser.achievements.includes('first_step')) {
        unlockAchievement('first_step');
    }

    // Consistent Week - 7-day streak
    if (currentUser.currentStreak >= 7 && !currentUser.achievements.includes('consistent_week')) {
        unlockAchievement('consistent_week');
    }

    // Wellness Warrior - 30 hrs exercise
    const exerciseTime = userActivities.filter(a => a.type === 'exercise').reduce((sum, a) => sum + a.duration, 0);
    if ((exerciseTime / 60) >= 30 && !currentUser.achievements.includes('wellness_warrior')) {
        unlockAchievement('wellness_warrior');
    }

    // Study Master - 100 hrs study
    const studyTime = userActivities.filter(a => a.type === 'study').reduce((sum, a) => sum + a.duration, 0);
    if ((studyTime / 60) >= 100 && !currentUser.achievements.includes('study_master')) {
        unlockAchievement('study_master');
    }

    // Balance Seeker - Equal study/exercise
    if (exerciseTime > 0 && studyTime > 0 && Math.abs(studyTime - exerciseTime) < 100 && !currentUser.achievements.includes('balance_seeker')) {
        unlockAchievement('balance_seeker');
    }

    // Quiz Champion - 90% score
    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    const userQuiz = quizScores.find(q => q.userId === currentUser.id);
    if (userQuiz && userQuiz.score >= 90 && !currentUser.achievements.includes('quiz_champion')) {
        unlockAchievement('quiz_champion');
    }

    // Streak Master - 30-day streak
    if (currentUser.currentStreak >= 30 && !currentUser.achievements.includes('streak_master')) {
        unlockAchievement('streak_master');
    }

    // Wellness Guru - 50 hrs exercise
    if ((exerciseTime / 60) >= 50 && !currentUser.achievements.includes('wellness_guru')) {
        unlockAchievement('wellness_guru');
    }
}

function unlockAchievement(achievementId) {
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (achievement) {
        if (!currentUser.achievements) {
            currentUser.achievements = [];
        }
        currentUser.achievements.push(achievementId);
        currentUser.points = (currentUser.points || 0) + achievement.points;
        updateUserInStorage(currentUser);
        
        // Refresh dashboard so points and badges show immediately
        loadDashboard();
        alert(`🎉 Achievement Unlocked!\n${achievement.emoji} ${achievement.name}\n+${achievement.points} points!`);
    }
}

// ==================== DASHBOARD ====================
function loadDashboard() {
    if (!currentUser) return;
    // Ensure we use the freshest persisted user (in case storage was updated elsewhere)
    const saved = JSON.parse(localStorage.getItem(DB.currentUser)) || null;
    if (saved && saved.id === currentUser.id) {
        currentUser = saved;
    }
    const moodConfig = MOOD_CONFIG[currentUser.currentMood || 'neutral'];
    document.getElementById('dashboardUserName').textContent = currentUser.name;
    document.getElementById('moodEmoji').textContent = moodConfig.emoji;

    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
    activities = activities.filter(a => a.userId === currentUser.id);

    // Calculate statistics
    const studyTime = activities
        .filter(a => a.type === 'study')
        .reduce((sum, a) => sum + a.duration, 0);

    const exerciseTime = activities
        .filter(a => a.type === 'exercise')
        .reduce((sum, a) => sum + a.duration, 0);

    const breakTime = activities
        .filter(a => a.type === 'break')
        .reduce((sum, a) => sum + a.duration, 0);

    document.getElementById('totalStudyHours').textContent = (studyTime / 60).toFixed(1) + 'h';
    document.getElementById('totalExerciseTime').textContent = exerciseTime + ' min';
    document.getElementById('totalBreakTime').textContent = breakTime + ' min';
    
    // Streak and Points
    document.getElementById('currentStreak').textContent = (currentUser.currentStreak || 0) + ' days';
    document.getElementById('totalPoints').textContent = (currentUser.points || 0) + ' ⭐';
    document.getElementById('achievementCount').textContent = (currentUser.achievements ? currentUser.achievements.length : 0) + ' 🏆';

    // Get quiz score
    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    const userQuiz = quizScores.find(q => q.userId === currentUser.id);
    document.getElementById('quizScore').textContent = userQuiz ? userQuiz.score + '%' : '0%';
    
    // Health Status
    const healthStatus = document.getElementById('healthIndicator');
    const ratio = studyTime / (breakTime + exerciseTime || 1);
    let healthHtml = '';
    
    const studyHealth = studyTime > 180 ? 'danger' : studyTime > 120 ? 'warning' : 'good';
    const wellnessHealth = breakTime + exerciseTime < 30 ? 'danger' : breakTime + exerciseTime < 60 ? 'warning' : 'good';
    const balanceHealth = ratio > 4 ? 'danger' : ratio > 2 ? 'warning' : 'good';
    
    healthHtml += `
        <div class="health-item ${studyHealth}">
            <span>📚 Study Load</span>
            <span>${studyTime} min ${studyHealth === 'danger' ? '⚠️' : '✓'}</span>
        </div>
        <div class="health-item ${wellnessHealth}">
            <span>💪 Wellness Time</span>
            <span>${breakTime + exerciseTime} min ${wellnessHealth === 'danger' ? '⚠️' : '✓'}</span>
        </div>
        <div class="health-item ${balanceHealth}">
            <span>⚖️ Balance Ratio</span>
            <span>${ratio.toFixed(1)}:1 ${balanceHealth === 'danger' ? '⚠️' : '✓'}</span>
        </div>
    `;
    
    healthStatus.innerHTML = healthHtml;

    // Load today's activities
    const today = new Date().toISOString().split('T')[0];
    const todayActivities = activities.filter(a => a.date === today);

    const todayContainer = document.getElementById('todayActivities');
    let html = '';

    if (todayActivities.length === 0) {
        html = '<p style="color: #6b7280; text-align: center;">No activities logged for today yet.</p>';
    } else {
        todayActivities.forEach(activity => {
            const icon = activity.type === 'study' ? '📚' : activity.type === 'exercise' ? '🏃' : '😌';
            html += `
                <div class="activity-item">
                    <div class="activity-item-info">
                        <div class="activity-item-title">${icon} ${activity.subject}</div>
                        <div class="activity-item-time">${activity.type}</div>
                    </div>
                    <div class="activity-item-duration">${activity.duration} min</div>
                </div>
            `;
        });
    }

    todayContainer.innerHTML = html;

    // Render checkpoint progress UI based on total points
    try { renderCheckpoints(); } catch (e) { /* ignore if UI not present yet */ }

    // Render subject assessment widget
    try { renderSubjectAssessmentWidget(); } catch (e) { /* ignore if UI not present yet */ }

    // Create charts
    createBalanceChart(studyTime, exerciseTime, breakTime);
    createActivityChart(activities);
    // Create quiz performance chart
    const userQuizScore = (quizScores && userQuiz) ? userQuiz.score : null;
    createQuizChart(userQuizScore);
    try { updateOverloadBadge(); } catch (e) { /* ignore if UI not ready */ }
}

function createQuizChart(percentage) {
    const canvas = document.getElementById('quizChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 300;
    canvas.height = 180;

    ctx.clearRect(0,0,canvas.width,canvas.height);
    const centerX = canvas.width/2;
    const centerY = canvas.height/2 - 10;
    const radius = 60;

    const correctPerc = percentage || 0;
    const incorrectPerc = 100 - correctPerc;

    // draw correct slice
    const start = -Math.PI/2;
    const correctAngle = (correctPerc/100) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.fillStyle = '#10b981';
    ctx.arc(centerX, centerY, radius, start, start + correctAngle);
    ctx.closePath();
    ctx.fill();

    // draw incorrect slice
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.fillStyle = '#ef4444';
    ctx.arc(centerX, centerY, radius, start + correctAngle, start + correctAngle + (incorrectPerc/100)*2*Math.PI);
    ctx.closePath();
    ctx.fill();

    // center text
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((percentage!==null?percentage:0) + '%', centerX, centerY);

    // legend
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#10b981';
    ctx.fillRect(20, canvas.height - 30, 12, 12);
    ctx.fillStyle = '#111827';
    ctx.fillText('Correct', 40, canvas.height - 20);

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(120, canvas.height - 30, 12, 12);
    ctx.fillStyle = '#111827';
    ctx.fillText('Incorrect', 140, canvas.height - 20);
}

function createBalanceChart(study, exercise, rest) {
    const canvas = document.getElementById('balanceChart');
    const ctx = canvas.getContext('2d');

    // Simple pie chart
    const total = study + exercise + rest || 1;
    const studyPercent = (study / total) * 100;
    const exercisePercent = (exercise / total) * 100;
    const restPercent = (rest / total) * 100;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw pie chart
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    drawPie(ctx, centerX, centerY, radius, studyPercent, exercisePercent, restPercent);
}

function drawPie(ctx, centerX, centerY, radius, study, exercise, rest) {
    const colors = ['#3b82f6', '#10b981', '#8b5cf6'];
    const percentages = [study, exercise, rest];
    const labels = ['Study', 'Exercise', 'Rest'];

    let currentAngle = -Math.PI / 2;

    percentages.forEach((percent, index) => {
        const sliceAngle = (percent / 100) * 2 * Math.PI;

        // Draw slice
        ctx.fillStyle = colors[index];
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fill();

        // Draw label
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(percent.toFixed(0) + '%', labelX, labelY);

        currentAngle += sliceAngle;
    });

    // Draw legend
    const legendY = centerY + radius + 30;
    labels.forEach((label, index) => {
        ctx.fillStyle = colors[index];
        ctx.fillRect(10, legendY + index * 20, 15, 15);

        ctx.fillStyle = '#1f2937';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 30, legendY + index * 20 + 7);
    });
}

function createActivityChart(activities) {
    const canvas = document.getElementById('activityChart');
    const ctx = canvas.getContext('2d');

    // Count activities by type
    const studyCount = activities.filter(a => a.type === 'study').length;
    const exerciseCount = activities.filter(a => a.type === 'exercise').length;
    const restCount = activities.filter(a => a.type === 'break').length;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw simple bar chart
    const barWidth = 60;
    const maxHeight = 200;
    const maxCount = Math.max(studyCount, exerciseCount, restCount, 1);
    const spacing = 80;

    const data = [
        { label: '📚 Study', count: studyCount, color: '#059669' },
        { label: '🏃 Exercise', count: exerciseCount, color: '#10b981' },
        { label: '😌 Rest', count: restCount, color: '#34d399' }
    ];

    data.forEach((item, index) => {
        const x = 40 + index * spacing;
        const barHeight = (item.count / maxCount) * maxHeight;
        const y = 250 - barHeight;

        // Draw bar
        ctx.fillStyle = item.color;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(item.count, x + barWidth / 2, y - 5);

        // Draw label
        ctx.fillStyle = '#1f2937';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(item.label, x + barWidth / 2, 260);
    });
}

// ==================== CHECKPOINTS (POINT-BASED MILESTONES) ====================
function getCheckpointTiers() {
    return [
        { id: 'cp1', title: 'Novice', points: 50, desc: 'First milestone: get into the habit' },
        { id: 'cp2', title: 'Explorer', points: 100, desc: 'Keep the momentum going' },
        { id: 'cp3', title: 'Adept', points: 250, desc: 'Well on your way' },
        { id: 'cp4', title: 'Expert', points: 500, desc: 'Top performer' },
        { id: 'cp5', title: 'Legend', points: 1000, desc: 'Elite contributor' }
    ];
}

function renderSubjectAssessmentWidget() {
    const container = document.getElementById('subjectAssessmentWidget');
    if (!container) return;

    let assessments = JSON.parse(localStorage.getItem(DB.subjectAssessments)) || [];
    let userAssessments = assessments.filter(a => a.userId === currentUser.id);

    if (userAssessments.length === 0) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem;">
                <div>
                    <h3 style="margin: 0 0 0.5rem 0; color: #374151;">📊 Subject Assessment - Key Differentiator</h3>
                    <p style="margin: 0; color: #6b7280; font-size: 0.95rem;">Identify weak subjects and reallocate study time based on data! Take quick NCERT-based tests to unlock personalized study recommendations.</p>
                </div>
                <button class="btn btn-primary" onclick="showPage('subjects')" style="white-space: nowrap;">Take Test</button>
            </div>
        `;
    } else {
        const weakCount = userAssessments.filter(a => a.classification === 'weak').length;
        const normalCount = userAssessments.filter(a => a.classification === 'normal').length;
        const strongCount = userAssessments.filter(a => a.classification === 'strong').length;
        const avgScore = Math.round(userAssessments.reduce((sum, a) => sum + a.score, 0) / userAssessments.length);

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1.5rem;">
                <div>
                    <h3 style="margin: 0 0 0.75rem 0; color: #374151;">📊 Subject Assessment Results</h3>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
                        <div style="background: white; padding: 0.75rem; border-radius: 6px; text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: #667eea;">${avgScore}%</div>
                            <div style="font-size: 0.75rem; color: #6b7280;">Avg Score</div>
                        </div>
                        <div style="background: white; padding: 0.75rem; border-radius: 6px; text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: #ef4444;">${weakCount}</div>
                            <div style="font-size: 0.75rem; color: #6b7280;">Weak 📉</div>
                        </div>
                        <div style="background: white; padding: 0.75rem; border-radius: 6px; text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: #f59e0b;">${normalCount}</div>
                            <div style="font-size: 0.75rem; color: #6b7280;">Normal 📊</div>
                        </div>
                        <div style="background: white; padding: 0.75rem; border-radius: 6px; text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: #10b981;">${strongCount}</div>
                            <div style="font-size: 0.75rem; color: #6b7280;">Strong 📈</div>
                        </div>
                    </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-primary" onclick="displayStudyAllocation(generateStudyAllocation())" style="white-space: nowrap;">View Study Plan</button>
                    <button class="btn btn-secondary" onclick="showPage('subjects')" style="white-space: nowrap;">Retake Test</button>
                </div>
            </div>
        `;
    }
}

// ==================== CHECKPOINTS (POINT-BASED MILESTONES) ====================
function getCheckpointTiers() {
    return [
        { id: 'cp1', title: 'Novice', points: 50, desc: 'First milestone: get into the habit' },
        { id: 'cp2', title: 'Explorer', points: 100, desc: 'Keep the momentum going' },
        { id: 'cp3', title: 'Adept', points: 250, desc: 'Well on your way' },
        { id: 'cp4', title: 'Expert', points: 500, desc: 'Top performer' },
        { id: 'cp5', title: 'Legend', points: 1000, desc: 'Elite contributor' }
    ];
}

function renderCheckpoints() {
    const container = document.getElementById('checkpointsContainer');
    if (!container) return;

    const points = (currentUser && currentUser.points) ? currentUser.points : 0;
    const tiers = getCheckpointTiers();

    // Find next tier
    let nextTier = tiers.find(t => points < t.points) || null;
    let unlockedCount = tiers.filter(t => points >= t.points).length;

    let html = `<div style="padding:0.75rem; border-radius:8px; background:#f8fafc; border:1px solid #e6eef7;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:0.5rem;">
            <div>
                <strong>🏁 Checkpoints</strong>
                <div style="font-size:0.9rem; color:#6b7280;">Reach milestones to unlock rewards and badges</div>
            </div>
            <div style="text-align:right;">
                <div style="font-weight:bold;">${points} ⭐</div>
                <div style="font-size:0.85rem; color:#6b7280;">${unlockedCount}/${tiers.length} unlocked</div>
            </div>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
    `;

    tiers.forEach(t => {
        const unlocked = points >= t.points;
        html += `<div style="flex:0 0 160px; padding:0.5rem; border-radius:6px; border:2px ${unlocked? 'solid #667eea' : 'solid #e5e7eb'}; background:${unlocked? '#f0f4ff' : '#fff'};">
            <div style="font-size:1.25rem; font-weight:700;">${t.title}</div>
            <div style="font-size:0.85rem; color:#6b7280;">${t.points} pts</div>
            <div style="font-size:0.8rem; color:#374151; margin-top:0.4rem;">${t.desc}</div>
            <div style="margin-top:0.5rem; font-size:0.8rem; color:${unlocked? '#10b981' : '#6b7280'};">${unlocked? 'Unlocked' : 'Locked'}</div>
        </div>`;
    });

    html += `</div>`;

    // Progress to next tier
    if (nextTier) {
        const progress = Math.min(100, Math.round((points / nextTier.points) * 100));
        html += `<div style="margin-top:0.75rem;">
            <div style="font-size:0.9rem; color:#6b7280; margin-bottom:0.35rem;">Progress to next: <strong>${nextTier.title}</strong> — ${points}/${nextTier.points} pts</div>
            <div style="background:#eef2ff; border-radius:6px; height:12px; overflow:hidden;"><div style="width:${progress}%; height:100%; background:#667eea;"></div></div>
        </div>`;
    } else {
        html += `<div style="margin-top:0.75rem; font-weight:600; color:#10b981;">All checkpoints unlocked — great job!</div>`;
    }

    html += `</div>`;

    container.innerHTML = html;
}

// ==================== REWARDS ====================
function loadRewards() {
    const pointsDisplay = document.getElementById('pointsDisplay');
    const tiersDisplay = document.getElementById('tiersDisplay');
    const badgesDisplay = document.getElementById('badgesDisplay');

    // Show current points
    pointsDisplay.innerHTML = `<div style="text-align: center; font-size: 2rem; margin: 1rem 0;">
        <strong>${currentUser.points || 0} ⭐ Points</strong>
    </div>`;

    // Show current tier
    let currentTier = REWARD_TIERS[0];
    for (let tier of REWARD_TIERS) {
        if (currentUser.points >= tier.minPoints && currentUser.points <= tier.maxPoints) {
            currentTier = tier;
            break;
        }
    }

    let tiersHtml = `<div style="margin: 1rem 0;"><strong>Current Tier: ${currentTier.emoji} ${currentTier.tier.toUpperCase()}</strong></div>`;
    tiersHtml += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">';

    REWARD_TIERS.forEach(tier => {
        const isActive = currentUser.points >= tier.minPoints && currentUser.points <= tier.maxPoints;
        tiersHtml += `
            <div style="padding: 1rem; border: 2px ${isActive ? 'solid #667eea' : 'solid #e5e7eb'}; border-radius: 6px; text-align: center; ${isActive ? 'background: #f0f4ff;' : ''}">
                <div style="font-size: 2rem;">${tier.emoji}</div>
                <div style="font-weight: bold; text-transform: uppercase;">${tier.tier}</div>
                <div style="font-size: 0.9rem; color: #6b7280;">${tier.minPoints}-${tier.maxPoints === Infinity ? '∞' : tier.maxPoints}</div>
                <div style="font-size: 0.85rem; color: #059669; margin-top: 0.5rem;">${tier.benefits}</div>
            </div>
        `;
    });

    tiersHtml += '</div>';
    tiersDisplay.innerHTML = tiersHtml;

    // Show achievements/badges
    let badgesHtml = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem;">';

    ACHIEVEMENTS.forEach(achievement => {
        const isUnlocked = currentUser.achievements && currentUser.achievements.includes(achievement.id);
        badgesHtml += `
            <div style="padding: 1rem; border: 2px ${isUnlocked ? 'solid #667eea' : 'solid #e5e7eb'}; border-radius: 6px; text-align: center; ${isUnlocked ? 'background: #f0f4ff;' : 'opacity: 0.6;'}">
                <div style="font-size: 3rem;">${achievement.emoji}</div>
                <div style="font-weight: bold; font-size: 0.9rem;">${achievement.name}</div>
                <div style="font-size: 0.8rem; color: #6b7280; margin: 0.5rem 0;">${achievement.desc}</div>
                <div style="font-size: 0.9rem; color: #059669;">+${achievement.points} pts</div>
                <div style="font-size: 0.75rem; color: #10b981; margin-top: 0.5rem;">${isUnlocked ? '✓ Unlocked' : 'Locked'}</div>
            </div>
        `;
    });

    badgesHtml += '</div>';
    badgesDisplay.innerHTML = badgesHtml;
}

// ==================== QUIZ ====================
const quizQuestions = [
    {
        question: 'What is the Pomodoro Technique?',
        options: [
            'A technique that involves studying for 25 minutes followed by a 5-minute break',
            'A method of cooking pasta',
            'A form of meditation',
            'A time management tool for cooking'
        ],
        correct: 0
    },
    {
        question: 'Which of the following is a benefit of regular exercise on brain function?',
        options: [
            'Increased memory retention and focus',
            'Reduced cognitive ability',
            'Decreased blood flow to the brain',
            'No significant impact on learning'
        ],
        correct: 0
    },
    {
        question: 'What is Active Recall?',
        options: [
            'Retrieving information from memory without looking at notes',
            'Reading textbooks multiple times',
            'Passively reviewing study materials',
            'Creating detailed notes while studying'
        ],
        correct: 0
    },
    {
        question: 'How long should a typical study session be for optimal retention?',
        options: [
            '30-50 minutes with breaks in between',
            '2-3 hours without any breaks',
            '1-2 minutes',
            '24 hours continuously'
        ],
        correct: 0
    },
    {
        question: 'What is spaced repetition?',
        options: [
            'Reviewing material at increasing intervals over time',
            'Studying the same material once',
            'Reviewing material only before exams',
            'Memorizing everything in one session'
        ],
        correct: 0
    },
    {
        question: 'How much exercise per week is recommended for optimal brain health?',
        options: [
            '150 minutes of moderate aerobic activity',
            'No exercise is needed',
            '5 minutes per week',
            'Exercise has no impact on brain health'
        ],
        correct: 0
    },
    {
        question: 'What does the "forgetting curve" concept describe?',
        options: [
            'How quickly we forget information if not reviewed',
            'A mathematical graph of study materials',
            'The curve of a pencil',
            'The shape of textbook pages'
        ],
        correct: 0
    },
    {
        question: 'Which of the following improves focus and concentration?',
        options: [
            'Regular breaks and physical activity',
            'Working continuously without rest',
            'Studying for 12+ hours daily',
            'Avoiding any movement while studying'
        ],
        correct: 0
    },
    {
        question: 'What is the ideal sleep duration for students?',
        options: [
            '7-9 hours per night',
            '2-3 hours per night',
            'Sleep is not important for learning',
            '15+ hours per night'
        ],
        correct: 0
    },
    {
        question: 'How does physical exercise enhance learning?',
        options: [
            'It increases blood flow, oxygen, and BDNF which improve memory and learning',
            'It has no effect on learning',
            'It only improves physical health',
            'It reduces concentration'
        ],
        correct: 0
    },
    {
        question: 'What is the concept of "chunking" in learning?',
        options: [
            'Breaking down complex information into smaller, manageable pieces',
            'Eating snacks while studying',
            'Dividing study groups into teams',
            'Splitting study time equally'
        ],
        correct: 0
    },
    {
        question: 'Which study environment is most conducive to learning?',
        options: [
            'A quiet, well-lit space with minimal distractions',
            'A noisy, crowded area',
            'A dark room',
            'Studying while multitasking with TV'
        ],
        correct: 0
    }
];

function initializeQuiz() {
    const container = document.getElementById('quizContainer');

    // Check if user already completed quiz
    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    const userQuizScore = quizScores.find(q => q.userId === currentUser.id);

    if (userQuizScore) {
        displayQuizResults(userQuizScore.score);
        return;
    }

    // Build a shuffled quiz set each time until the user completes it
    // Create a deep copy of quizQuestions and shuffle questions and options
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }

    const questionSet = quizQuestions.map(q => ({ question: q.question, options: [...q.options], correct: q.correct }));
    shuffleArray(questionSet);

    // For each question, shuffle options and keep track of which option is correct
    const quizCurrentSet = questionSet.map(q => {
        const opts = q.options.map((text, idx) => ({ text, originalIndex: idx }));
        shuffleArray(opts);
        const correctOptionIndex = opts.findIndex(o => o.originalIndex === q.correct);
        return { question: q.question, options: opts.map(o => o.text), correctIndex: correctOptionIndex };
    });

    // Save the generated set for submit verification
    window.quizCurrentSet = quizCurrentSet;

    let html = '<div class="quiz-progress"><div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div><div class="progress-text"><span id="progressText">Question 1 of ' + quizCurrentSet.length + '</span></div></div>';
    html += '<form id="quizForm" onsubmit="submitQuiz(event)">';

    quizCurrentSet.forEach((q, index) => {
        html += '<div class="quiz-question" id="q' + index + '" style="display: ' + (index === 0 ? 'block' : 'none') + ';">';
        html += '<div class="quiz-question-text">' + (index + 1) + '. ' + q.question + '</div>';
        html += '<div class="quiz-options">';

        q.options.forEach((option, oIndex) => {
            html += '<label class="quiz-option"><input type="radio" name="q' + index + '" value="' + oIndex + '" required> ' + option + '</label>';
        });

        html += '</div></div>';
    });

    html += '<div style="display: flex; gap: 1rem; margin-top: 2rem;">';
    html += '<button type="button" class="btn btn-secondary" id="prevBtn" onclick="previousQuestion()" style="display: none;">Previous</button>';
    html += '<button type="button" class="btn btn-primary" id="nextBtn" onclick="nextQuestion()">Next</button>';
    html += '<button type="submit" class="btn btn-success" id="submitBtn" onclick="submitQuiz(event)" style="display: none;">Submit Quiz</button>';
    html += '</div>';

    html += '</form>';

    container.innerHTML = html;
    window.quizCurrentQuestion = 0;
}

function nextQuestion() {
    const current = document.getElementById('q' + window.quizCurrentQuestion);
    const selected = current.querySelector('input[type="radio"]:checked');

    if (!selected) {
        alert('Please select an answer!');
        return;
    }

    const totalQ = (window.quizCurrentSet && window.quizCurrentSet.length) || quizQuestions.length;
    if (window.quizCurrentQuestion < totalQ - 1) {
        document.getElementById('q' + window.quizCurrentQuestion).style.display = 'none';
        window.quizCurrentQuestion++;
        document.getElementById('q' + window.quizCurrentQuestion).style.display = 'block';

        updateQuizProgress();
    }
}

function previousQuestion() {
    if (window.quizCurrentQuestion > 0) {
        document.getElementById('q' + window.quizCurrentQuestion).style.display = 'none';
        window.quizCurrentQuestion--;
        document.getElementById('q' + window.quizCurrentQuestion).style.display = 'block';

        updateQuizProgress();
    }
}

function updateQuizProgress() {
    const totalQ = (window.quizCurrentSet && window.quizCurrentSet.length) || quizQuestions.length;
    const progress = ((window.quizCurrentQuestion + 1) / totalQ) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('progressText').textContent = 'Question ' + (window.quizCurrentQuestion + 1) + ' of ' + totalQ;

    document.getElementById('prevBtn').style.display = window.quizCurrentQuestion === 0 ? 'none' : 'block';
    document.getElementById('nextBtn').style.display = window.quizCurrentQuestion === totalQ - 1 ? 'none' : 'block';
    document.getElementById('submitBtn').style.display = window.quizCurrentQuestion === totalQ - 1 ? 'block' : 'none';
}

function submitQuiz(event) {
    event.preventDefault();

    const form = document.getElementById('quizForm');
    let score = 0;
    const set = (window.quizCurrentSet && window.quizCurrentSet.length) ? window.quizCurrentSet : quizQuestions.map(q=>({options:q.options, correctIndex:q.correct}));

    set.forEach((q, index) => {
        const selected = form.querySelector('input[name="q' + index + '"]:checked');
        if (selected) {
            const chosen = parseInt(selected.value);
            const correct = (window.quizCurrentSet && window.quizCurrentSet[index]) ? window.quizCurrentSet[index].correctIndex : q.correctIndex;
            if (chosen === correct) score++;
        }
    });

    const totalQ = (window.quizCurrentSet && window.quizCurrentSet.length) || quizQuestions.length;
    const percentage = Math.round((score / totalQ) * 100);

    // Save quiz score
    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    quizScores = quizScores.filter(q => q.userId !== currentUser.id);

    quizScores.push({
        userId: currentUser.id,
        score: percentage,
        correctAnswers: score,
        totalQuestions: totalQ,
        completedAt: new Date().toISOString()
    });

    localStorage.setItem(DB.quizScores, JSON.stringify(quizScores));

    // Add points to user
    currentUser.points = (currentUser.points || 0) + 50;
    updateUserInStorage(currentUser);
    // Refresh dashboard so points show immediately
    loadDashboard();

    displayQuizResults(percentage);
}

function displayQuizResults(percentage) {
    const container = document.getElementById('quizContainer');

    let feedback = '';
    if (percentage >= 80) {
        feedback = 'Excellent! You have great knowledge about study techniques and wellness!';
    } else if (percentage >= 60) {
        feedback = 'Good! You have solid understanding. Keep learning more!';
    } else if (percentage >= 40) {
        feedback = 'Fair. Review the materials and try again to improve!';
    } else {
        feedback = 'Keep learning! Understanding study techniques will help you succeed.';
    }

    const html = `
        <div class="quiz-results">
            <h3>Quiz Completed!</h3>
            <div class="quiz-score">${percentage}%</div>
            <div class="quiz-feedback">${feedback}</div>
            <p>You earned 50 points!</p>
            <button class="btn btn-primary" onclick="showPage('dashboard')">Back to Dashboard</button>
        </div>
    `;

    container.innerHTML = html;
}

// ==================== PROFILE ====================
function loadProfile() {
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;

    const memberSince = new Date(currentUser.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    document.getElementById('profileMemberSince').textContent = memberSince;
    document.getElementById('profilePoints').textContent = (currentUser.points || 0) + ' Points';
    document.getElementById('profileStreak').textContent = (currentUser.currentStreak || 0) + ' days 🔥';

    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
    activities = activities.filter(a => a.userId === currentUser.id);

    const studyTime = activities.filter(a => a.type === 'study').reduce((sum, a) => sum + a.duration, 0);
    const exerciseTime = activities.filter(a => a.type === 'exercise').reduce((sum, a) => sum + a.duration, 0);
    const restTime = activities.filter(a => a.type === 'break').reduce((sum, a) => sum + a.duration, 0);
    const totalActivities = activities.length;

    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    const userQuiz = quizScores.find(q => q.userId === currentUser.id);

    const statsHtml = `
        <div class="stat-item">
            <span class="stat-item-label">Total Activities Logged</span>
            <span class="stat-item-value">${totalActivities}</span>
        </div>
        <div class="stat-item">
            <span class="stat-item-label">Study Time</span>
            <span class="stat-item-value">${(studyTime / 60).toFixed(1)} hours</span>
        </div>
        <div class="stat-item">
            <span class="stat-item-label">Exercise Time</span>
            <span class="stat-item-value">${exerciseTime} minutes</span>
        </div>
        <div class="stat-item">
            <span class="stat-item-label">Rest Time</span>
            <span class="stat-item-value">${restTime} minutes</span>
        </div>
        <div class="stat-item">
            <span class="stat-item-label">Quiz Score</span>
            <span class="stat-item-value">${userQuiz ? userQuiz.score + '%' : 'Not taken yet'}</span>
        </div>
    `;

    document.getElementById('profileStats').innerHTML = statsHtml;
}

// ==================== UTILITY FUNCTIONS ====================
function updateUserInStorage(user) {
    let users = JSON.parse(localStorage.getItem(DB.users)) || [];
    const idx = users.findIndex(u => u.id === user.id);
    if (idx === -1) {
        users.push(user);
    } else {
        users[idx] = user;
    }
    localStorage.setItem(DB.users, JSON.stringify(users));
    // also update currentUser stored copy so reload/return shows updated data
    localStorage.setItem(DB.currentUser, JSON.stringify(user));
    currentUser = user;
}

// ==================== INITIALIZATION ====================
window.addEventListener('load', function() {
    const savedUser = localStorage.getItem(DB.currentUser);
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateNavigation();
        // If a returning user, load dashboard and show recall greeting
        loadDashboard();
        showWelcomeBack();
    } else {
        updateNavigation();
    }
    try { updateOverloadBadge(); } catch (e) { /* ignore if function not available yet */ }
});

// ==================== WELCOME / RECALL ====================
function getRecentSummary(userId, limit = 5) {
    let activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
    activities = activities.filter(a => a.userId === userId);
    // sort by createdAt desc
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const recent = activities.slice(0, limit).map(a => ({ type: a.type, subject: a.subject, duration: a.duration, date: a.date }));

    const totals = {
        study: activities.filter(a => a.type === 'study').reduce((s, a) => s + a.duration, 0),
        exercise: activities.filter(a => a.type === 'exercise').reduce((s, a) => s + a.duration, 0),
        rest: activities.filter(a => a.type === 'break').reduce((s, a) => s + a.duration, 0),
        count: activities.length
    };

    let quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];
    const userQuiz = quizScores.find(q => q.userId === userId);

    return { recent, totals, quiz: userQuiz };
}

function showWelcomeBack() {
    if (!currentUser) return;
    const banner = document.getElementById('welcomeBanner');
    if (!banner) return;

    const lastLogin = currentUser.lastLoginPrev ? new Date(currentUser.lastLoginPrev).toLocaleString() : null;
    const summary = getRecentSummary(currentUser.id, 5);

    let html = `<div style="padding: 1rem; border-radius: 8px; background: linear-gradient(90deg,#eef2ff,#ffffff); border: 1px solid #e6e9f9;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem;">
            <div>
                <strong style="font-size:1.05rem;">Welcome back, ${currentUser.name} ${currentUser.currentMood ? getMoodConfig(currentUser.currentMood).emoji : ''}</strong>
                <div style="color:#374151; font-size:0.9rem;">${lastLogin ? 'Last visited: ' + lastLogin : 'Nice to meet you! Start by generating your schedule.'}</div>
            </div>
            <div style="text-align:right;">
                <div style="font-weight:bold;">${(currentUser.points||0)} ⭐</div>
                <div style="font-size:0.85rem; color:#6b7280;">${(currentUser.currentStreak||0)} days 🔥</div>
            </div>
        </div>
        <hr style="margin:0.75rem 0; border:none; border-top:1px solid #eef2ff;">
        <div style="display:flex; gap:1rem; align-items:flex-start;">
            <div style="flex:1;">
                <div style="font-weight:600; margin-bottom:0.25rem;">Recent activity</div>
                ${summary.recent.length === 0 ? '<div style="color:#6b7280;">No recent activities. Log one to start your streak!</div>' : '<ul style="margin:0; padding-left:1.25rem;">' + summary.recent.map(r => `<li>${r.date}: ${r.type==='study'?'📚':r.type==='exercise'?'🏃':'😌'} ${r.subject} — ${r.duration} min</li>`).join('') + '</ul>'}
            </div>
            <div style="width:220px;">
                <div style="font-weight:600; margin-bottom:0.25rem;">Totals</div>
                <div style="font-size:0.9rem; color:#374151;">Study: ${(summary.totals.study/60).toFixed(1)} h</div>
                <div style="font-size:0.9rem; color:#374151;">Exercise: ${summary.totals.exercise} min</div>
                <div style="font-size:0.9rem; color:#374151;">Rest: ${summary.totals.rest} min</div>
                <div style="font-size:0.85rem; color:#6b7280; margin-top:0.5rem;">Activities logged: ${summary.totals.count}</div>
            </div>
        </div>
        <div style="text-align:right; margin-top:0.75rem;"><button class="btn btn-sm" onclick="dismissWelcomeAndShowMotivation()">Dismiss</button></div>
    </div>`;

    banner.innerHTML = html;
    banner.style.display = 'block';
        // Auto-hide banner after 8 seconds and show motivational message
        if (welcomeHideTimer) clearTimeout(welcomeHideTimer);
        welcomeHideTimer = setTimeout(() => {
            banner.style.display = 'none';
            showMotivationalMessage();
        }, 8000);
}

    function dismissWelcomeAndShowMotivation() {
        const banner = document.getElementById('welcomeBanner');
        if (welcomeHideTimer) {
            clearTimeout(welcomeHideTimer);
            welcomeHideTimer = null;
        }
        if (banner) banner.style.display = 'none';
        showMotivationalMessage();
    }

    function showMotivationalMessage(duration = 6000) {
        const container = document.getElementById('motivationalMessage');
        if (!container) return;
        const msg = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
        container.innerHTML = `<div style="padding: 0.75rem; border-radius:6px; background: linear-gradient(90deg,#fff7ed,#fff); border:1px solid #fde68a; display:flex; justify-content:space-between; align-items:center;">
            <div style="font-weight:600;">${msg}</div>
            <div><button class="btn btn-sm" onclick="document.getElementById('motivationalMessage').style.display='none'">Close</button></div>
        </div>`;
        container.style.display = 'block';
        setTimeout(() => {
            container.style.display = 'none';
        }, duration);
    }

    // ==================== DATA INSPECTOR (debug) ====================
    function toggleDataInspector() {
        const el = document.getElementById('dataInspector');
        if (!el) return;
        if (el.style.display === 'none' || el.style.display === '') {
            renderDataInspector();
            el.style.display = 'block';
        } else {
            el.style.display = 'none';
        }
    }

    function renderDataInspector() {
        const el = document.getElementById('dataInspector');
        if (!el) return;

        const users = JSON.parse(localStorage.getItem(DB.users)) || [];
        const savedCurrent = JSON.parse(localStorage.getItem(DB.currentUser)) || null;
        const activities = JSON.parse(localStorage.getItem(DB.activities)) || [];
        const quizScores = JSON.parse(localStorage.getItem(DB.quizScores)) || [];

        const dump = {
            currentUserVar: currentUser,
            savedCurrentUser: savedCurrent,
            users: users,
            activitiesCount: activities.length,
            activitiesSample: activities.slice(0,5),
            quizScores: quizScores
        };

        el.textContent = JSON.stringify(dump, null, 2);
    }

// ==================== TO-DO LIST ====================
const TODO_POINTS = {
    low: 5,
    medium: 15,
    high: 25
};

function createTodo(event) {
    event.preventDefault();

    const title = document.getElementById('todoTitle').value;
    const category = document.getElementById('todoCategory').value;
    const priority = document.getElementById('todoPriority').value;
    const dueDate = document.getElementById('todoDueDate').value;

    if (!title || !category || !priority || !dueDate) {
        alert('Please fill all fields!');
        return;
    }

    let todos = JSON.parse(localStorage.getItem(DB.todos)) || [];

    const newTodo = {
        id: Date.now(),
        userId: currentUser.id,
        title: title,
        category: category,
        priority: priority,
        dueDate: dueDate,
        completed: false,
        pointsAwarded: 0,
        createdAt: new Date().toISOString()
    };

    todos.push(newTodo);
    localStorage.setItem(DB.todos, JSON.stringify(todos));

    document.getElementById('todoForm').reset();
    alert('Task created successfully!');
    loadTodos();
}

function toggleTodo(todoId) {
    let todos = JSON.parse(localStorage.getItem(DB.todos)) || [];
    const todo = todos.find(t => t.id === todoId);

    if (!todo) return;

    todo.completed = !todo.completed;

    // Award points when completed (only once)
    if (todo.completed && todo.pointsAwarded === 0) {
        const points = TODO_POINTS[todo.priority] || 5;
        currentUser.points = (currentUser.points || 0) + points;
        todo.pointsAwarded = points;
        updateUserInStorage(currentUser);
        alert(`✨ Task completed! +${points} points`);
    }

    localStorage.setItem(DB.todos, JSON.stringify(todos));
    loadTodos();
    // Refresh dashboard to show updated points
    if (currentUser) {
        loadDashboard();
    }
}

function deleteTodo(todoId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    let todos = JSON.parse(localStorage.getItem(DB.todos)) || [];
    todos = todos.filter(t => t.id !== todoId);
    localStorage.setItem(DB.todos, JSON.stringify(todos));
    loadTodos();
}

function loadTodos() {
    let todos = JSON.parse(localStorage.getItem(DB.todos)) || [];
    todos = todos.filter(t => t.userId === currentUser.id);

    // Sort by due date ascending
    todos.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    const container = document.getElementById('todoListContainer');
    let html = '';

    if (todos.length === 0) {
        html = '<p style="color: #6b7280; text-align: center; padding: 2rem;">No tasks yet. Create one to get started!</p>';
    } else {
        const categoryEmoji = { study: '📚', exercise: '🏃', wellness: '🧘', other: '📝' };
        const priorityColor = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

        todos.forEach(todo => {
            const emoji = categoryEmoji[todo.category] || '📝';
            const color = priorityColor[todo.priority] || '#6b7280';
            const isOverdue = new Date(todo.dueDate) < new Date() && !todo.completed;
            const dueDisplay = new Date(todo.dueDate).toLocaleDateString();

            html += `<div style="padding:1rem; border-radius:6px; border-left:4px solid ${color}; background:${todo.completed ? '#f0fdf4' : '#fff'}; opacity:${todo.completed ? '0.7' : '1'};">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem;">
                    <div style="flex:1;">
                        <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.5rem;">
                            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})" style="cursor:pointer; width:18px; height:18px;">
                            <strong style="text-decoration:${todo.completed ? 'line-through' : 'none'};">${emoji} ${todo.title}</strong>
                            <span style="background:${color}; color:white; padding:0.2rem 0.6rem; border-radius:12px; font-size:0.8rem; font-weight:600; text-transform:capitalize;">${todo.priority}</span>
                        </div>
                        <div style="color:#6b7280; font-size:0.9rem; margin-bottom:0.5rem;">Category: <strong>${todo.category}</strong></div>
                        <div style="color:#6b7280; font-size:0.9rem;">Due: <strong>${dueDisplay}</strong>${isOverdue ? ' <span style="color:#ef4444;">⚠️ Overdue</span>' : ''}</div>
                        ${todo.pointsAwarded > 0 ? `<div style="color:#10b981; font-size:0.9rem; margin-top:0.5rem; font-weight:600;">✓ Completed! +${todo.pointsAwarded} points</div>` : ''}
                    </div>
                    <div>
                        <button class="btn btn-sm" onclick="deleteTodo(${todo.id})" style="padding:0.4rem 0.8rem; background:#ef4444; color:white; border:none; border-radius:4px; cursor:pointer;">Delete</button>
                    </div>
                </div>
            </div>`;
        });
    }

    container.innerHTML = html;
}

// ==================== CHATBOT (AI STUDY ASSISTANT) ====================
const CHATBOT_RESPONSES = {
    'hi|hello|hey': '👋 Hey there! I\'m your study assistant. I can help you with:\n- 📚 Study tips and techniques\n- ⏰ Schedule creation and planning\n- 💪 Motivation and wellness advice\n- 🎯 Weak subject focus strategies\n- 🧠 Quiz preparation tips\n\nWhat do you need help with?',
    'study tips|how to study|study techniques': '📚 Here are some powerful study tips:\n\n✅ **Pomodoro Technique**: Study for 25 mins, take 5 min break\n✅ **Active Recall**: Test yourself without looking at notes\n✅ **Spaced Repetition**: Review material at increasing intervals\n✅ **Chunking**: Break complex info into smaller pieces\n✅ **Teach Others**: Explain concepts to reinforce learning\n✅ **Sleep Matters**: 7-9 hours for memory consolidation\n\nTry logging activities to track your study sessions!',
    'schedule|how to schedule|time management': '⏰ Smart scheduling tips:\n\n1️⃣ **Use the Schedule Generator** - Select your mood & subjects\n2️⃣ **Include Breaks** - Take 5-10 min breaks every 25 mins\n3️⃣ **Balance Study & Wellness** - Mix study with exercise\n4️⃣ **Prioritize Weak Subjects** - Check your Subject Assessment\n5️⃣ **Set Realistic Goals** - Don\'t overload yourself\n\nGo to the **Schedule** page to create your personalized routine!',
    'weak subject|weak|struggling': '📉 Struggling with a subject? Here\'s my strategy:\n\n1️⃣ **Take the Subject Assessment** - Identify weak areas (📊 Subjects page)\n2️⃣ **Create Focus Tasks** - Add weak subjects to your To-Do list\n3️⃣ **Daily Practice** - Dedicate 30+ mins daily to weak subjects\n4️⃣ **Use NCERT Materials** - Build fundamentals first\n5️⃣ **Active Learning** - Don\'t just read, practice problems!\n6️⃣ **Get Points** - Complete tasks on weak subjects = rewards!\n\nWhich subject are you struggling with?',
    'motivation|motivate|demotivated': '💪 Remember why you started! Here\'s some motivation:\n\n🌟 **Small wins add up** - Every study session is progress\n🌟 **Consistency beats intensity** - Study 1 hour daily > 7 hours once\n🌟 **You\'ve got this** - Your brain is powerful and adaptable\n🌟 **Track your wins** - See your points, streaks, and achievements grow\n🌟 **Break it down** - Big goals seem easier when broken into tasks\n\nHit the **Dashboard** to see your amazing progress! 🚀',
    'quiz|preparation|exam': '🧠 Quiz preparation strategy:\n\n1️⃣ **Take the Wellness Quiz** - Learn study techniques (+50 pts)\n2️⃣ **Review Key Concepts** - Summarize in bullet points\n3️⃣ **Active Recall Practice** - Test yourself repeatedly\n4️⃣ **Time Management** - Practice under time pressure\n5️⃣ **Get Rest Before** - Sleep well the night before\n6️⃣ **Stay Confident** - You\'re well-prepared!\n\nVisit the **Quiz** page when you\'re ready!',
    'achievement|points|rewards': '🏆 How to earn points & rewards:\n\n⭐ **Quiz**: +50 pts for completing Wellness Quiz\n⭐ **Activities**: +10 pts per activity logged\n⭐ **Tasks**: +5-25 pts per to-do completed (by priority)\n⭐ **Assessment**: +10-30 pts per subject test\n⭐ **Achievements**: +5-200 pts for unlocking badges\n\n📈 **Reward Tiers**:\n🥉 Bronze (0-99): 5% bonus\n🥈 Silver (100-249): 10% bonus\n🥇 Gold (250-499): 15% bonus\n💎 Platinum (500+): 20% bonus + Special badges\n\nEarn more to unlock higher tiers!',
    'default': '😊 I can help with study strategies, scheduling, motivation, weak subjects, quiz prep, and more! Try asking me about any of these topics, or type "help" for suggestions.'
};

function loadChatbot() {
    const messagesDiv = document.getElementById('chatMessages');
    
    // Load chat history
    let history = JSON.parse(localStorage.getItem(DB.chatHistory)) || [];
    let userChats = history.filter(m => m.userId === currentUser.id);

    if (userChats.length === 0) {
        // Show welcome message
        const welcome = {
            userId: currentUser.id,
            message: CHATBOT_RESPONSES['hi|hello|hey'],
            sender: 'bot',
            timestamp: new Date().toISOString()
        };
        messagesDiv.innerHTML = `<div class="chat-message bot-message">
            <div class="chat-bubble" style="background:#f0f4ff; color:#1f2937; padding:1rem; border-radius:8px; margin-bottom:1rem; border-left:4px solid #667eea;">
                ${welcome.message.split('\n').join('<br>')}
            </div>
        </div>`;
    } else {
        // Display history
        displayChatHistory(userChats);
    }
}

function displayChatHistory(messages) {
    const messagesDiv = document.getElementById('chatMessages');
    let html = '';

    messages.forEach(msg => {
        if (msg.sender === 'user') {
            html += `<div class="chat-message user-message">
                <div class="chat-bubble" style="background:#667eea; color:white; padding:0.75rem 1rem; border-radius:8px; margin-bottom:0.5rem; max-width:70%; margin-left:auto; word-wrap:break-word;">
                    ${msg.message}
                </div>
            </div>`;
        } else {
            html += `<div class="chat-message bot-message">
                <div class="chat-bubble" style="background:#f0f4ff; color:#1f2937; padding:0.75rem 1rem; border-radius:8px; margin-bottom:0.5rem; max-width:85%; word-wrap:break-word; border-left:4px solid #667eea;">
                    ${msg.message.split('\n').join('<br>')}
                </div>
            </div>`;
        }
    });

    messagesDiv.innerHTML = html;
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function sendChatMessage(event) {
    event.preventDefault();

    const input = document.getElementById('chatInput');
    const userMessage = input.value.trim();

    if (!userMessage) return;

    // Save user message
    let history = JSON.parse(localStorage.getItem(DB.chatHistory)) || [];
    history.push({
        userId: currentUser.id,
        message: userMessage,
        sender: 'user',
        timestamp: new Date().toISOString()
    });

    // Generate bot response
    const botResponse = generateBotResponse(userMessage);
    history.push({
        userId: currentUser.id,
        message: botResponse,
        sender: 'bot',
        timestamp: new Date().toISOString()
    });

    localStorage.setItem(DB.chatHistory, JSON.stringify(history));

    // Display messages
    displayChatHistory(history.filter(m => m.userId === currentUser.id));

    input.value = '';
    input.focus();
}

function generateBotResponse(userMessage) {
    const msg = userMessage.toLowerCase();

    // Check for keyword matches
    for (const [keywords, response] of Object.entries(CHATBOT_RESPONSES)) {
        if (keywords === 'default') continue;
        const keywordList = keywords.split('|');
        if (keywordList.some(kw => msg.includes(kw))) {
            return response;
        }
    }

    // Smart context-based responses
    if (msg.includes('math') || msg.includes('chemistry') || msg.includes('physics') || msg.includes('biology') || msg.includes('english')) {
        return '📚 Great! To focus on that subject:\n\n1️⃣ Take the **Subject Assessment** to see your current level\n2️⃣ Add it to your **To-Do List** as a priority task\n3️⃣ Use the **Schedule Generator** to plan focused study sessions\n4️⃣ Log your study **Activities** to track progress\n\nConsistency is key to mastering any subject! 💪';
    }

    if (msg.includes('help') || msg.includes('what can you do')) {
        return '🎯 Here\'s what I can help with:\n\n📚 Study Tips - Techniques to learn effectively\n⏰ Scheduling - Create personalized study schedules\n💪 Weak Subjects - Strategies to improve struggling areas\n🧠 Quiz Prep - Prepare for assessments\n🏆 Motivation - Stay motivated and on track\n🎯 Rewards - Understand points and achievements\n\nJust ask me about any topic! 😊';
    }

    if (msg.includes('thank|thanks|thanks!')) {
        return '😊 Happy to help! Remember, success is a journey. Keep logging activities, completing tasks, and tracking your progress. You\'ve got this! 🚀';
    }

    // Default response
    return CHATBOT_RESPONSES['default'];
}