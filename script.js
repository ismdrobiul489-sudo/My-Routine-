// Global function definitions
function parseTime(timeStr) {
    const [time, period] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    
    if (period === 'PM' && hours !== 12) {
        hours += 12;
    } else if (period === 'AM' && hours === 12) {
        hours = 0;
    }
    
    return hours * 60 + minutes; // Return minutes from midnight
}

function highlightCurrentRoutine() {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    // Get current day
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDay = dayNames[now.getDay()];
    
    // Remove all existing highlights
    document.querySelectorAll('.routine-container tbody tr').forEach(row => {
        row.classList.remove('current-routine-highlight');
    });
    
    // Find and highlight current routine for the current day
    const currentRoutineContainer = document.getElementById(`${currentDay}-routine`);
    if (currentRoutineContainer) {
        const rows = currentRoutineContainer.querySelectorAll('tbody tr');
        
        for (let i = 0; i < rows.length; i++) {
            const timeCell = rows[i].querySelector('td:first-child');
            if (!timeCell) continue;
            
            const timeText = timeCell.textContent.trim();
            
            // Handle time ranges like "7:30 AM – 2:30 PM"
            if (timeText.includes('–') || timeText.includes('-')) {
                const [startTime, endTime] = timeText.split(/[–-]/).map(t => t.trim());
                const startMinutes = parseTime(startTime);
                const endMinutes = parseTime(endTime);
                
                if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
                    rows[i].classList.add('current-routine-highlight');
                    break;
                }
            }
            // Handle single time like "6:00 AM"
            else {
                const routineMinutes = parseTime(timeText);
                const nextRow = rows[i + 1];
                let nextRoutineMinutes = 24 * 60; // End of day if no next routine
                
                if (nextRow) {
                    const nextTimeCell = nextRow.querySelector('td:first-child');
                    if (nextTimeCell) {
                        const nextTimeText = nextTimeCell.textContent.trim();
                        if (nextTimeText.includes('–') || nextTimeText.includes('-')) {
                            const [nextStartTime] = nextTimeText.split(/[–-]/).map(t => t.trim());
                            nextRoutineMinutes = parseTime(nextStartTime);
                        } else {
                            nextRoutineMinutes = parseTime(nextTimeText);
                        }
                    }
                }
                
                if (currentMinutes >= routineMinutes && currentMinutes < nextRoutineMinutes) {
                    rows[i].classList.add('current-routine-highlight');
                    break;
                }
            }
        }
    }
}

function showRoutine(day) {
    const dayId = `${day}-routine`;
    const buttonId = `${day}-btn`;

    document.querySelectorAll('.routine-container').forEach(div => {
        div.classList.add('hidden');
    });
    document.getElementById(dayId).classList.remove('hidden');

    document.querySelectorAll('button[id$="-btn"]').forEach(btn => {
        btn.classList.remove('font-bold', 'text-accent', 'dark:text-accent');
        btn.classList.add('font-medium', 'text-gray-700', 'dark:text-gray-300');
    });
    document.getElementById(buttonId).classList.remove('font-medium', 'text-gray-700', 'dark:text-gray-300');
    document.getElementById(buttonId).classList.add('font-bold', 'text-accent', 'dark:text-accent');

    // Update the h3 title for the selected routine
    const routineTitleElement = document.getElementById(`${dayId}-title`);
    if (routineTitleElement) {
        const dayNames = {
            'saturday': 'শনিবার',
            'sunday': 'রবিবার',
            'monday': 'সোমবার',
            'tuesday': 'মঙ্গলবার',
            'wednesday': 'বুধবার',
            'thursday': 'বৃহস্পতিবার',
            'friday': 'শুক্রবার'
        };
        routineTitleElement.textContent = `${dayNames[day]} বারের রুটিন`;
    }

    loadRoutineData(day); // Load data for the selected day
}

document.addEventListener('DOMContentLoaded', () => {
    const currentDateElement = document.getElementById('current-date');

    const daysOfWeekBengali = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
    const buttonIdsByDay = ['sunday-btn', 'monday-btn', 'tuesday-btn', 'wednesday-btn', 'thursday-btn', 'friday-btn', 'saturday-btn'];

    function updateDate() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        const formattedDate = now.toLocaleDateString('bn-BD', options);
        currentDateElement.textContent = formattedDate;
    }

    updateDate();
    setInterval(updateDate, 60 * 60 * 1000); // Update every hour

    const dayButtons = document.querySelectorAll('header button[id$="-btn"]');

    dayButtons.forEach(button => {
        button.addEventListener('click', () => {
            const buttonId = button.id;
            const day = buttonId.replace('-btn', '');
            showRoutine(day);
        });
    });

    // Determine current day and show its routine
    const today = new Date();
    const currentDayIndex = today.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const currentDayButtonId = buttonIdsByDay[currentDayIndex];
    const currentDay = currentDayButtonId.replace('-btn', '');

    // Simulate click on the current day's button to display its routine and set the h3 title
    if (document.getElementById(currentDayButtonId)) {
        showRoutine(currentDay);
    } else {
        // Fallback to Saturday if current day button not found
        showRoutine('saturday');
    }

    // Add event listeners to save data on input
    document.querySelectorAll('.routine-container tbody td[contenteditable="true"]').forEach(cell => {
        cell.addEventListener('input', (event) => {
            const day = event.target.closest('.routine-container').id.replace('-routine', '');
            saveRoutineData(day);
        });
    });

    // Add event listeners for checklist items
    document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            saveChecklistData();
            calculateChecklistScore();
        });
    });

    document.querySelectorAll('.checklist-score').forEach(scoreInput => {
        scoreInput.addEventListener('input', () => {
            saveChecklistData();
            calculateChecklistScore();
        });
    });

    // Initial calculation on page load
    loadChecklistData();
    calculateChecklistScore();
    
    // Initial highlight of current routine
    highlightCurrentRoutine();
    
    // Update routine highlighting every minute
    setInterval(highlightCurrentRoutine, 60000);

});

// Daily Checklist functionality
function calculateChecklistScore() {
    const checkboxes = document.querySelectorAll('.checklist-checkbox');
    const scoreInputs = document.querySelectorAll('.checklist-score');
    let totalScore = 0;

    checkboxes.forEach((checkbox, index) => {
        if (checkbox.checked) {
            const score = parseInt(scoreInputs[index].value, 10);
            if (!isNaN(score) && score >= 1 && score <= 5) {
                totalScore += score;
            }
        }
    });

    document.getElementById('total-checklist-score').textContent = totalScore;
    displayScoreExplanation(totalScore);
}

function displayScoreExplanation(score) {
    const score25_30 = document.getElementById('score-25-30');
    const score20_25 = document.getElementById('score-20-25');
    const score15_20 = document.getElementById('score-15-20');
    const scoreBelow15 = document.getElementById('score-below-15');

    // Reset all styles
    score25_30.classList.remove('font-bold', 'text-blue-700', 'bg-gray-200');
    score25_30.classList.add('text-blue-500');

    score20_25.classList.remove('font-bold', 'text-green-700', 'bg-gray-200');
    score20_25.classList.add('text-green-500');

    score15_20.classList.remove('font-bold', 'text-yellow-700', 'bg-gray-200');
    score15_20.classList.add('text-yellow-500');

    scoreBelow15.classList.remove('font-bold', 'text-red-700', 'bg-gray-200');
    scoreBelow15.classList.add('text-red-500');

    if (score >= 25 && score <= 30) {
        score25_30.classList.add('font-bold', 'text-blue-700', 'bg-gray-200');
        score25_30.classList.remove('text-blue-500');
    } else if (score >= 20 && score < 25) {
        score20_25.classList.add('font-bold', 'text-green-700', 'bg-gray-200');
        score20_25.classList.remove('text-green-500');
    } else if (score >= 15 && score < 20) {
        score15_20.classList.add('font-bold', 'text-yellow-700', 'bg-gray-200');
        score15_20.classList.remove('text-yellow-500');
    } else if (score < 15) {
        scoreBelow15.classList.add('font-bold', 'text-red-700', 'bg-gray-200');
        scoreBelow15.classList.remove('text-red-500');
    }
}

// Function to save routine data
function saveRoutineData(day) {
    const routineContainer = document.getElementById(`${day}-routine`);
    if (!routineContainer) return;

    const routineData = {};
    routineContainer.querySelectorAll('tbody tr').forEach((row, index) => {
        const time = row.children[0].textContent;
        const activity = row.children[1].textContent;
        routineData[index] = { time, activity };
    });

    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10); // YYYY-MM-DD
    localStorage.setItem(`routine-${dateKey}-${day}`, JSON.stringify(routineData));
}

// Function to load routine data
function loadRoutineData(day) {
    const routineContainer = document.getElementById(`${day}-routine`);
    if (!routineContainer) return;

    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10); // YYYY-MM-DD
    const savedData = localStorage.getItem(`routine-${dateKey}-${day}`);

    if (savedData) {
        const routineData = JSON.parse(savedData);
        routineContainer.querySelectorAll('tbody tr').forEach((row, index) => {
            if (routineData[index]) {
                row.children[1].textContent = routineData[index].activity;
            }
        });
    }
}

// Daily Checklist save/load functionality
function saveChecklistData() {
    const checkboxes = document.querySelectorAll('.checklist-checkbox');
    const scoreInputs = document.querySelectorAll('.checklist-score');
    const checklistData = [];

    checkboxes.forEach((checkbox, index) => {
        checklistData.push({
            checked: checkbox.checked,
            score: scoreInputs[index].value
        });
    });

    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10); // YYYY-MM-DD
    localStorage.setItem(`checklist-${dateKey}`, JSON.stringify(checklistData));
}

function loadChecklistData() {
    const today = new Date();
    const dateKey = today.toISOString().slice(0, 10);
    const savedData = localStorage.getItem(`checklist-${dateKey}`);

    if (savedData) {
        const checklistData = JSON.parse(savedData);
        const checkboxes = document.querySelectorAll('.checklist-checkbox');
        const scoreInputs = document.querySelectorAll('.checklist-score');

        checklistData.forEach((item, index) => {
            if (checkboxes[index]) {
                checkboxes[index].checked = item.checked;
            }
            if (scoreInputs[index]) {
                scoreInputs[index].value = item.score;
            }
        });
    }
}
