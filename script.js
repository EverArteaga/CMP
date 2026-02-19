// ==================== THEME MANAGEMENT ====================
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    document.getElementById('theme-icon').textContent = newTheme === 'light' ? '☀️' : '🌙';
    document.getElementById('theme-text').textContent = newTheme === 'light' ? 'CLARO' : 'OSCURO';
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById('theme-icon').textContent = '☀️';
        document.getElementById('theme-text').textContent = 'CLARO';
    }
}

// ==================== CLOCK FUNCTIONALITY ====================
function updateClock() {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    document.getElementById('time').textContent = `${hours}:${minutes}:${seconds}`;

    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = now.toLocaleDateString('es-ES', options);
    document.getElementById('date').textContent = dateStr;
}

function initClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

// ==================== TASKS MANAGEMENT ====================
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
    updateStatusBar();
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    tasksList.innerHTML = '';

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;

        li.innerHTML = `
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${index})"
            >
            <span class="task-text">${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${index})">ELIMINAR</button>
        `;

        tasksList.appendChild(li);
    });

    updateStats();
    updateStatusBar();
}

function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();

    if (text) {
        tasks.push({ text, completed: false, createdAt: new Date().toISOString() });
        saveTasks();
        renderTasks();
        input.value = '';
    }
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    if (tasks[index].completed) {
        tasks[index].completedAt = new Date().toISOString();
    }
    saveTasks();
    renderTasks();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

function handleTaskKeyPress(event) {
    if (event.key === 'Enter') {
        addTask();
    }
}

// ==================== WEATHER FUNCTIONALITY ====================
const weatherCodes = {
    0: { icon: '☀️', desc: 'Despejado' },
    1: { icon: '🌤️', desc: 'Mayormente despejado' },
    2: { icon: '⛅', desc: 'Parcialmente nublado' },
    3: { icon: '☁️', desc: 'Nublado' },
    45: { icon: '🌫️', desc: 'Niebla' },
    48: { icon: '🌫️', desc: 'Niebla con escarcha' },
    51: { icon: '🌦️', desc: 'Llovizna ligera' },
    53: { icon: '🌦️', desc: 'Llovizna moderada' },
    55: { icon: '🌦️', desc: 'Llovizna densa' },
    61: { icon: '🌧️', desc: 'Lluvia ligera' },
    63: { icon: '🌧️', desc: 'Lluvia moderada' },
    65: { icon: '🌧️', desc: 'Lluvia fuerte' },
    71: { icon: '🌨️', desc: 'Nevada ligera' },
    73: { icon: '🌨️', desc: 'Nevada moderada' },
    75: { icon: '🌨️', desc: 'Nevada fuerte' },
    77: { icon: '🌨️', desc: 'Nieve granulada' },
    80: { icon: '🌦️', desc: 'Chubascos ligeros' },
    81: { icon: '🌦️', desc: 'Chubascos moderados' },
    82: { icon: '🌦️', desc: 'Chubascos violentos' },
    85: { icon: '🌨️', desc: 'Chubascos de nieve ligeros' },
    86: { icon: '🌨️', desc: 'Chubascos de nieve fuertes' },
    95: { icon: '⛈️', desc: 'Tormenta' },
    96: { icon: '⛈️', desc: 'Tormenta con granizo ligero' },
    99: { icon: '⛈️', desc: 'Tormenta con granizo fuerte' }
};

async function fetchWeatherByCoords(lat, lon, locationName = '') {
    const weatherContent = document.getElementById('weatherContent');

    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
        );

        if (!response.ok) throw new Error('Error al obtener el clima');

        const data = await response.json();
        const weather = data.current_weather;

        const weatherInfo = weatherCodes[weather.weathercode] || { icon: '🌡️', desc: 'Desconocido' };

        weatherContent.innerHTML = `
            <div class="weather-display">
                ${locationName ? `<div class="detail-label" style="text-align: center; margin-bottom: 1rem;">${locationName}</div>` : ''}
                <div class="weather-icon">${weatherInfo.icon}</div>
                <div class="temperature">${Math.round(weather.temperature)}°C</div>
                <div class="weather-description">${weatherInfo.desc}</div>
                <div class="weather-details">
                    <div class="weather-detail">
                        <div class="detail-label">Viento</div>
                        <div class="detail-value">${Math.round(weather.windspeed)} km/h</div>
                    </div>
                    <div class="weather-detail">
                        <div class="detail-label">Dirección</div>
                        <div class="detail-value">${weather.winddirection}°</div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        weatherContent.innerHTML = `
            <div class="error">
                <p>No se pudo cargar el clima</p>
            </div>
        `;
    }
}

async function getWeather() {
    const weatherContent = document.getElementById('weatherContent');

    try {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    await fetchWeatherByCoords(lat, lon);
                },
                (error) => {
                    fetchWeatherByCoords(10.3932, -75.4832, 'Cartagena, Colombia');
                }
            );
        } else {
            fetchWeatherByCoords(10.3932, -75.4832, 'Cartagena, Colombia');
        }
    } catch (error) {
        weatherContent.innerHTML = `
            <div class="error">
                <p>No se pudo cargar el clima</p>
            </div>
        `;
    }
}

// ==================== POMODORO TIMER ====================
let pomodoroInterval = null;
let pomodoroTime = 25 * 60; // 25 minutes in seconds
let pomodoroMode = 'work'; // 'work' or 'break'
let pomodorosCompleted = parseInt(localStorage.getItem('pomodorosCompleted')) || 0;

function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroTime / 60);
    const seconds = pomodoroTime % 60;
    document.getElementById('pomodoroTimer').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    document.getElementById('pomodorosCompleted').textContent = pomodorosCompleted;
}

function startPomodoro() {
    if (pomodoroInterval) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        document.getElementById('pomodoroStatus').classList.remove('active');
        return;
    }

    document.getElementById('pomodoroStatus').classList.add('active');

    pomodoroInterval = setInterval(() => {
        pomodoroTime--;
        updatePomodoroDisplay();

        if (pomodoroTime <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            document.getElementById('pomodoroStatus').classList.remove('active');

            if (pomodoroMode === 'work') {
                pomodorosCompleted++;
                localStorage.setItem('pomodorosCompleted', pomodorosCompleted);
                pomodoroMode = 'break';
                pomodoroTime = 5 * 60; // 5 minute break
                document.getElementById('pomodoroMode').textContent = 'DESCANSO';
                showNotification('¡Tiempo de descanso! 🎉');
            } else {
                pomodoroMode = 'work';
                pomodoroTime = 25 * 60;
                document.getElementById('pomodoroMode').textContent = 'TRABAJO';
                showNotification('¡De vuelta al trabajo! 💪');
            }

            updatePomodoroDisplay();
            updateStats();
        }
    }, 1000);
}

function resetPomodoro() {
    if (pomodoroInterval) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
    }

    document.getElementById('pomodoroStatus').classList.remove('active');
    pomodoroMode = 'work';
    pomodoroTime = 25 * 60;
    document.getElementById('pomodoroMode').textContent = 'TRABAJO';
    updatePomodoroDisplay();
}

function showNotification(message) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Centro de Mando', { body: message });
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// ==================== NOTES MANAGEMENT ====================
function loadNotes() {
    const savedNotes = localStorage.getItem('quickNotes') || '';
    document.getElementById('quickNotes').value = savedNotes;
    updateCharCount();
}

function saveNotes() {
    const notes = document.getElementById('quickNotes').value;
    localStorage.setItem('quickNotes', notes);

    // Visual feedback
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '✓ GUARDADO';
    setTimeout(() => {
        btn.textContent = originalText;
    }, 1500);
}

function updateCharCount() {
    const notes = document.getElementById('quickNotes').value;
    document.getElementById('charCount').textContent = `${notes.length} caracteres`;
}

document.addEventListener('DOMContentLoaded', () => {
    const notesArea = document.getElementById('quickNotes');
    if (notesArea) {
        notesArea.addEventListener('input', updateCharCount);
    }
});

// ==================== QUICK LINKS MANAGEMENT ====================
let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [];

function saveLinks() {
    localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
}

function renderLinks() {
    const linksGrid = document.getElementById('linksGrid');
    linksGrid.innerHTML = '';

    quickLinks.forEach((link, index) => {
        const linkCard = document.createElement('a');
        linkCard.href = link.url;
        linkCard.target = '_blank';
        linkCard.className = 'link-card';
        linkCard.innerHTML = `
            <div class="link-name">${link.name}</div>
            <button class="link-delete" onclick="deleteLink(event, ${index})">×</button>
        `;

        linksGrid.appendChild(linkCard);
    });
}

function addLink() {
    const nameInput = document.getElementById('linkName');
    const urlInput = document.getElementById('linkUrl');

    const name = nameInput.value.trim();
    const url = urlInput.value.trim();

    if (name && url) {
        quickLinks.push({ name, url });
        saveLinks();
        renderLinks();
        nameInput.value = '';
        urlInput.value = '';
    }
}

function deleteLink(event, index) {
    event.preventDefault();
    event.stopPropagation();
    quickLinks.splice(index, 1);
    saveLinks();
    renderLinks();
}

// ==================== CALCULATOR ====================
let calcExpression = '';

function appendToCalc(value) {
    calcExpression += value;
    document.getElementById('calcDisplay').value = calcExpression;
}

function clearCalc() {
    calcExpression = '';
    document.getElementById('calcDisplay').value = '';
}

function backspace() {
    calcExpression = calcExpression.slice(0, -1);
    document.getElementById('calcDisplay').value = calcExpression;
}

function calculate() {
    try {
        const result = eval(calcExpression.replace('×', '*'));
        document.getElementById('calcDisplay').value = result;
        calcExpression = result.toString();
    } catch (error) {
        document.getElementById('calcDisplay').value = 'Error';
        calcExpression = '';
    }
}

// ==================== STATISTICS ====================
function updateStats() {
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;

    document.getElementById('totalTasksCompleted').textContent = completedTasks;
    document.getElementById('totalPomodoros').textContent = pomodorosCompleted;

    // Calculate productivity score
    const taskScore = totalTasks > 0 ? (completedTasks / totalTasks) * 50 : 0;
    const pomodoroScore = Math.min(pomodorosCompleted * 10, 50);
    const productivity = Math.round(taskScore + pomodoroScore);

    document.getElementById('productivityScore').textContent = `${productivity}%`;
    document.getElementById('productivityBar').style.width = `${productivity}%`;

    // Update bars
    const taskPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    document.getElementById('tasksBar').style.width = `${taskPercentage}%`;

    const pomodoroPercentage = Math.min((pomodorosCompleted / 8) * 100, 100);
    document.getElementById('pomodoroBar').style.width = `${pomodoroPercentage}%`;

    // Streak calculation (simplified - just check if there are completed tasks today)
    const today = new Date().toDateString();
    const hasCompletedToday = tasks.some(t => {
        return t.completed && t.completedAt &&
            new Date(t.completedAt).toDateString() === today;
    });

    let streak = parseInt(localStorage.getItem('streak')) || 0;
    const lastActiveDate = localStorage.getItem('lastActiveDate');

    if (hasCompletedToday && lastActiveDate !== today) {
        streak++;
        localStorage.setItem('streak', streak);
        localStorage.setItem('lastActiveDate', today);
    }

    document.getElementById('currentStreak').textContent = streak;
    const streakPercentage = Math.min((streak / 30) * 100, 100);
    document.getElementById('streakBar').style.width = `${streakPercentage}%`;
}

// ==================== STATUS BAR ====================
function updateStatusBar() {
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;

    document.getElementById('taskCount').textContent = `${completedTasks}/${totalTasks}`;

    const productivity = document.getElementById('productivityScore').textContent;
    document.getElementById('productivityLevel').textContent = productivity;
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function () {
    loadSavedTheme();
    initClock();
    renderTasks();
    getWeather();
    updatePomodoroDisplay();
    loadNotes();
    renderLinks();
    updateStats();
    updateStatusBar();

    // System status animation
    let statusCount = 0;
    setInterval(() => {
        statusCount++;
        const statuses = ['OPERACIONAL', 'ACTIVO', 'EN LÍNEA', 'CONECTADO'];
        document.getElementById('systemStatus').textContent = statuses[statusCount % statuses.length];
    }, 3000);
});
