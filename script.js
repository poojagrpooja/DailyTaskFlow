document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
});

function initApp() {
    // Initialize empty data structure
    if (!localStorage.getItem("app_initialized")) {
        initializeEmptyData();
        localStorage.setItem("app_initialized", "true");
    }

    // Set up theme toggle
    setupThemeToggle();
    
    // Set up sidebar
    setupSidebar();
    
    // Set up tabs
    setupTabs();
    
    // Initialize calendar
    initCalendar();
    
    // Set up time slots
    setupTimeSlots();
    
    // Set up modals
    setupModals();
    
    // Set up health tracker
    setupHealthTracker();
    
    // Set up dashboard
    setupDashboard();
    
    // Set up reminders
    setupReminders();
    
    // Set up settings
    setupSettings();
    
    // Check for alarms immediately
    checkAlarms();
    
    // Set interval to check alarms every second
    setInterval(checkAlarms, 1000);
    
    // Update current date in header
    updateCurrentDate();

    // Always show today's time slots on first run
    const today = new Date();
    const todayStr = formatDateString(today.getFullYear(), today.getMonth(), today.getDate());
    selectDate(todayStr);
}

function initializeEmptyData() {
    console.log("Initializing empty data structure...");
    
    // Initialize empty arrays for tasks and events
    const today = new Date();
    const todayStr = formatDateString(today.getFullYear(), today.getMonth(), today.getDate());
    
    // Initialize empty time slots
    localStorage.setItem(`timeSlots_${todayStr}`, JSON.stringify([]));
    
    // Initialize empty streak
    localStorage.setItem("streak", "0");
    
    // Initialize empty health activities
    localStorage.setItem(`health_${todayStr}`, JSON.stringify([]));
    
    // Initialize empty reminders
    localStorage.setItem("reminders", JSON.stringify([]));
    
    // Set default settings
    localStorage.setItem("theme", "light");
    localStorage.setItem("themeColor", "blue");
    localStorage.setItem("fontSize", "medium");
    localStorage.setItem("notificationSounds", "true");
    localStorage.setItem("selectedAlarmSound", "default");
    localStorage.setItem("timeFormat", "12h");
    localStorage.setItem("weekStart", "sunday");
    localStorage.setItem("desktopNotifications", "true");
    localStorage.setItem("backupFrequency", "weekly");
    
    console.log("Empty data structure initialized successfully!");
}

// Update current date
function updateCurrentDate() {
    const currentDateElement = document.getElementById('current-date');
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = today.toLocaleDateString('en-US', options);
}

// Theme Toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const darkModeToggle = document.getElementById('dark-mode');
    const storedTheme = localStorage.getItem('theme') || 'light';
    
    // Set initial theme
    document.body.className = `${storedTheme}-theme`;
    
    if (storedTheme === 'dark') {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
        if (darkModeToggle) darkModeToggle.checked = true;
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
        if (darkModeToggle) darkModeToggle.checked = false;
    }
    
    // Theme toggle button
    themeToggle.addEventListener('click', toggleTheme);
    
    // Settings dark mode toggle
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            toggleTheme();
        });
    }
    
    function toggleTheme() {
        const currentTheme = document.body.className.includes('light') ? 'light' : 'dark';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.body.className = `${newTheme}-theme`;
        
        if (newTheme === 'dark') {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
            if (darkModeToggle) darkModeToggle.checked = true;
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
            if (darkModeToggle) darkModeToggle.checked = false;
        }
        
        localStorage.setItem('theme', newTheme);
    }
}

// Sidebar
function setupSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarNavItems = document.querySelectorAll('.sidebar-nav li');
    const pageTitle = document.getElementById('page-title');
    
    // Toggle sidebar
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('collapsed');
    });
    
    // Sidebar navigation
    sidebarNavItems.forEach(item => {
        item.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            
            // Remove active class from all items
            sidebarNavItems.forEach(item => item.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Show corresponding tab
            showTab(tabName);
            
            // Update page title
            pageTitle.textContent = tabName.charAt(0).toUpperCase() + tabName.slice(1);
        });
    });
}

// Tabs
function setupTabs() {
    // Calendar view options
    const calendarViewOptions = document.querySelectorAll('.calendar-view-options button');
    
    calendarViewOptions.forEach(button => {
        button.addEventListener('click', function() {
            calendarViewOptions.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // TODO: Implement different calendar views
        });
    });
    
    // Dashboard date range selector
    const dateRangeOptions = document.querySelectorAll('.date-range-selector button');
    
    dateRangeOptions.forEach(button => {
        button.addEventListener('click', function() {
            dateRangeOptions.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update dashboard data based on selected range
            updateDashboard();
        });
    });
    
    // Health tabs
    const healthTabBtns = document.querySelectorAll('.health-tab-btn');
    const healthTabContents = document.querySelectorAll('.health-tab-content');
    
    healthTabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            
            // Remove active class from all tabs
            healthTabBtns.forEach(btn => btn.classList.remove('active'));
            healthTabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to selected tab
            this.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

function showTab(tabName) {
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Hide all tabs
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Calendar
function initCalendar() {
    const today = new Date();
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const monthYearElement = document.getElementById('month-year');
    
    prevMonthBtn.addEventListener('click', function() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentMonth, currentYear);
    });
    
    nextMonthBtn.addEventListener('click', function() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentMonth, currentYear);
    });
    
    // Initial render
    renderCalendar(currentMonth, currentYear);
}

function renderCalendar(month, year) {
    const calendarDays = document.getElementById('calendar-days');
    const monthYearElement = document.getElementById('month-year');
    const today = new Date();
    const selectedDate = getSelectedDate();
    
    // Clear previous calendar
    calendarDays.innerHTML = '';
    
    // Set month and year
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    monthYearElement.textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month
    const firstDay = new Date(year, month, 1).getDay();
    
    // Get number of days in month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Get number of days in previous month
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    // Calculate total cells needed (previous month days + current month days + next month days)
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
    
    // Add previous month days
    for (let i = 0; i < firstDay; i++) {
        const day = daysInPrevMonth - firstDay + i + 1;
        const prevMonth = month - 1 < 0 ? 11 : month - 1;
        const prevYear = month - 1 < 0 ? year - 1 : year;
        const dateStr = formatDateString(prevYear, prevMonth, day);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month past';
        dayElement.textContent = day;
        dayElement.setAttribute('data-date', dateStr);
        calendarDays.appendChild(dayElement);
    }
    
    // Add current month days
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = formatDateString(year, month, i);
        const hasEvents = checkForEvents(dateStr);
        const isPast = new Date(year, month, i) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const isToday = i === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        const isSelected = selectedDate && i === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
        
        const dayElement = document.createElement('div');
        dayElement.className = `calendar-day ${isPast ? 'past' : ''}${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}${hasEvents ? ' has-events' : ''}`;
        dayElement.textContent = i;
        dayElement.setAttribute('data-date', dateStr);
        
        if (!isPast) {
            dayElement.addEventListener('click', function() {
                selectDate(dateStr);
            });
        }
        
        calendarDays.appendChild(dayElement);
    }
    
    // Add next month days
    const remainingCells = totalCells - (firstDay + daysInMonth);
    for (let i = 1; i <= remainingCells; i++) {
        const nextMonth = month + 1 > 11 ? 0 : month + 1;
        const nextYear = month + 1 > 11 ? year + 1 : year;
        const dateStr = formatDateString(nextYear, nextMonth, i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = i;
        dayElement.setAttribute('data-date', dateStr);
        calendarDays.appendChild(dayElement);
    }
    
    // Update upcoming events
    updateUpcomingEvents();
}

function formatDateString(year, month, day) {
    return `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

function selectDate(dateStr) {
    // Remove selected class from all days
    const days = document.querySelectorAll('.calendar-day');
    days.forEach(day => day.classList.remove('selected'));
    
    // Add selected class to selected day
    const selectedDay = document.querySelector(`.calendar-day[data-date="${dateStr}"]`);
    if (selectedDay) {
        selectedDay.classList.add('selected');
    }
    
    // Store selected date
    localStorage.setItem('selectedDate', dateStr);
    
    // Update selected date display
    const date = new Date(dateStr);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('selected-date-display').textContent = date.toLocaleDateString('en-US', options);
    
    // Load time slots for selected date
    loadTimeSlots(dateStr);
}

function getSelectedDate() {
    const dateStr = localStorage.getItem('selectedDate');
    return dateStr ? new Date(dateStr) : new Date();
}

function checkForEvents(dateStr) {
    const timeSlots = JSON.parse(localStorage.getItem(`timeSlots_${dateStr}`) || '[]');
    return timeSlots.length > 0;
}

// Time Slots
function setupTimeSlots() {
    const addItemBtn = document.getElementById('add-item-btn');
    const quickAddBtn = document.getElementById('quick-add-btn');
    const createItemBtn = document.getElementById('create-item');
    const cancelItemBtn = document.getElementById('cancel-item');
    const addItemModal = document.getElementById('add-item-modal');
    const itemTypeRadios = document.querySelectorAll('input[name="item-type"]');
    const locationGroup = document.getElementById('location-group');
    
    // Populate time options
    populateTimeOptions();
    
    // Show/hide location field based on item type
    itemTypeRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            locationGroup.style.display = this.value === 'event' ? 'block' : 'none';
        });
    });
    
    // Add item button
    addItemBtn.addEventListener('click', function() {
        openAddItemModal();
    });
    
    // Quick add button
    quickAddBtn.addEventListener('click', function() {
        // Set default values for quick add
        document.getElementById('item-title').value = '';
        document.getElementById('item-description').value = '';
        document.getElementById('item-location').value = '';
        document.getElementById('type-event').checked = true;
        document.getElementById('location-group').style.display = 'block';
        
        // Set current time
        const now = new Date();
        document.getElementById('start-hour').value = now.getHours().toString().padStart(2, '0');
        document.getElementById('start-minute').value = now.getMinutes().toString().padStart(2, '0');
        
        // Show modal
        addItemModal.classList.add('active');
    });
    
    // Create item
    createItemBtn.addEventListener('click', function() {
        createNewItem();
    });
    
    // Cancel item
    cancelItemBtn.addEventListener('click', function() {
        addItemModal.classList.remove('active');
    });
}

function openAddItemModal() {
    // Set default times
    const now = new Date();
    document.getElementById('start-hour').value = now.getHours().toString().padStart(2, '0');
    document.getElementById('start-minute').value = now.getMinutes().toString().padStart(2, '0');
    
    // Reset form
    document.getElementById('item-title').value = '';
    document.getElementById('item-description').value = '';
    document.getElementById('item-location').value = '';
    document.getElementById('type-event').checked = true;
    document.getElementById('location-group').style.display = 'block';
    
    // Show modal
    document.getElementById('add-item-modal').classList.add('active');
}

function createNewItem() {
    const title = document.getElementById('item-title').value.trim();
    if (!title) {
        alert('Please enter a title');
        return;
    }

    const type = document.querySelector('input[name="item-type"]:checked').value;
    const startHour = document.getElementById('start-hour').value;
    const startMinute = document.getElementById('start-minute').value;
    const startTime = `${startHour.padStart(2, '0')}:${startMinute.padStart(2, '0')}`;
    const description = document.getElementById('item-description').value.trim();
    const location = type === 'event' ? document.getElementById('item-location').value.trim() : '';
    
    const selectedDate = getSelectedDate();
    const dateStr = selectedDate.toISOString().split('T')[0];
    
    // Create new time slot
    const newTimeSlot = {
        id: Date.now().toString(),
        startTime,
        endTime: startTime, // Add endTime for events
        title,
        type,
        description,
        location,
        completed: false,
        date: dateStr,
        reminderTime: "15" // Add default reminder time
    };

    // Get existing items for the selected date
    const savedTimeSlots = localStorage.getItem(`timeSlots_${dateStr}`);
    const timeSlots = savedTimeSlots ? JSON.parse(savedTimeSlots) : [];

    // Add new item to existing items
    timeSlots.push(newTimeSlot);

    // Save updated items
    localStorage.setItem(`timeSlots_${dateStr}`, JSON.stringify(timeSlots));

    // Set alarm for the new item
    setAlarm(dateStr, startTime, title, type);

    // Update all relevant sections
    loadTimeSlots(dateStr);
    updateUpcomingEvents();
    updateDashboard();
    updateReminderCount();

    // Close modal and reset form
    document.getElementById('add-item-modal').classList.remove('active');
    document.getElementById('item-title').value = '';
    document.getElementById('item-description').value = '';
    document.getElementById('item-location').value = '';
    document.getElementById('type-event').checked = true;
}

function populateTimeOptions() {
    const startHourSelect = document.getElementById('start-hour');
    const startMinuteSelect = document.getElementById('start-minute');
    
    // Clear options
    startHourSelect.innerHTML = '';
    startMinuteSelect.innerHTML = '';
    
    // Add hour options (0-23)
    for (let i = 0; i < 24; i++) {
        const hour = i.toString().padStart(2, '0');
        const option = document.createElement('option');
        option.value = hour;
        option.textContent = hour;
        startHourSelect.appendChild(option);
    }
    
    // Add minute options (0-59)
    for (let i = 0; i < 60; i++) {
        const minute = i.toString().padStart(2, '0');
        const option = document.createElement('option');
        option.value = minute;
        option.textContent = minute;
        startMinuteSelect.appendChild(option);
    }
}

function loadTimeSlots(dateStr) {
    const timeSlotsContainer = document.getElementById('time-slots');
    const timeSlots = JSON.parse(localStorage.getItem(`timeSlots_${dateStr}`) || '[]');
    const today = new Date();
    const selectedDate = new Date(dateStr);
    const isPastDate = selectedDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    // Clear container
    timeSlotsContainer.innerHTML = '';
    
    // Generate time slots (hourly from 0 to 23)
    for (let i = 0; i < 24; i++) {
        const hour = i.toString().padStart(2, '0');
        const timeStr = `${hour}:00`;
        const currentTime = new Date();
        const slotTime = new Date(dateStr);
        slotTime.setHours(i, 0, 0);
        const isPastTime = slotTime < currentTime;
        
        // Create time slot element
        const timeSlotElement = document.createElement('div');
        timeSlotElement.className = 'time-slot';
        
        // Time label
        const timeLabel = document.createElement('div');
        timeLabel.className = 'time-label';
        timeLabel.textContent = timeStr;
        
        // Time content
        const timeContent = document.createElement('div');
        timeContent.className = 'time-content';
        
        // Find items for this time slot
        const slotsInHour = timeSlots.filter(slot => {
            const [slotHour] = slot.startTime.split(':');
            return slotHour === hour;
        });
        
        if (slotsInHour.length > 0) {
            // Add items to time slot
            slotsInHour.forEach(slot => {
                const itemElement = document.createElement('div');
                itemElement.className = `time-item ${slot.type}${slot.completed ? ' completed' : ''}`;
                
                const itemHeader = document.createElement('div');
                itemHeader.className = 'time-item-header';
                
                const itemInfo = document.createElement('div');
                
                const itemTitle = document.createElement('div');
                itemTitle.className = 'time-item-title';
                itemTitle.textContent = slot.title;
                
                const itemTime = document.createElement('div');
                itemTime.className = 'time-item-time';
                itemTime.innerHTML = `<i class="fas fa-clock"></i> ${slot.startTime}`;
                
                itemInfo.appendChild(itemTitle);
                itemInfo.appendChild(itemTime);
                
                if (slot.location) {
                    const itemLocation = document.createElement('div');
                    itemLocation.className = 'time-item-location';
                    itemLocation.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${slot.location}`;
                    itemInfo.appendChild(itemLocation);
                }
                
                const itemActions = document.createElement('div');
                itemActions.className = 'time-item-actions';
                
                if (slot.type === 'task' && !isPastDate && !isPastTime) {
                    const completeBtn = document.createElement('button');
                    completeBtn.className = 'btn btn-icon';
                    completeBtn.innerHTML = `<input type="checkbox" ${slot.completed ? 'checked' : ''}>`;
                    completeBtn.addEventListener('click', function() {
                        toggleTaskCompletion(dateStr, slot.id);
                    });
                    itemActions.appendChild(completeBtn);
                }
                
                // Add delete button for all items
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn btn-icon delete-btn';
                deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
                deleteBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    if (confirm('Are you sure you want to delete this item?')) {
                        deleteTimeSlot(dateStr, slot.id);
                    }
                });
                itemActions.appendChild(deleteBtn);
                
                itemHeader.appendChild(itemInfo);
                itemHeader.appendChild(itemActions);
                
                itemElement.appendChild(itemHeader);
                
                if (slot.description) {
                    const itemDescription = document.createElement('div');
                    itemDescription.className = 'time-item-description';
                    itemDescription.textContent = slot.description;
                    itemElement.appendChild(itemDescription);
                }
                
                timeContent.appendChild(itemElement);
            });
        } else {
            // Empty time slot
            const emptySlot = document.createElement('div');
            emptySlot.className = 'empty-time-slot';
            emptySlot.addEventListener('click', function() {
                // Set time in modal
                document.getElementById('start-hour').value = hour;
                document.getElementById('start-minute').value = '00';
                
                // Show modal
                document.getElementById('add-item-modal').classList.add('active');
            });
            
            timeContent.appendChild(emptySlot);
        }
        
        timeSlotElement.appendChild(timeLabel);
        timeSlotElement.appendChild(timeContent);
        
        timeSlotsContainer.appendChild(timeSlotElement);
    }
}

function toggleTaskCompletion(dateStr, id) {
    const savedTimeSlots = localStorage.getItem(`timeSlots_${dateStr}`);
    if (!savedTimeSlots) return;

    const timeSlots = JSON.parse(savedTimeSlots);
    const taskIndex = timeSlots.findIndex(task => task.id === id);
    
    if (taskIndex !== -1) {
        // Toggle completion status
        timeSlots[taskIndex].completed = !timeSlots[taskIndex].completed;
        
        // Save updated items
        localStorage.setItem(`timeSlots_${dateStr}`, JSON.stringify(timeSlots));
        
        // Update all relevant sections
        loadTimeSlots(dateStr);
        updateUpcomingEvents();
        updateDashboard();
        updateReminderCount();
        
        // If task is completed, remove its alarm
        if (timeSlots[taskIndex].completed) {
            removeAlarm(id);
        }
    }
}

function deleteTimeSlot(dateStr, id) {
    // Get time slots from local storage
    const timeSlots = JSON.parse(localStorage.getItem(`timeSlots_${dateStr}`) || '[]');
    const updatedSlots = timeSlots.filter(slot => slot.id !== id);
    
    // Update local storage
    localStorage.setItem(`timeSlots_${dateStr}`, JSON.stringify(updatedSlots));
    
    // Remove alarm for this time slot
    removeAlarm(id);
    
    // Reload time slots
    loadTimeSlots(dateStr);
    
    // Update calendar to hide event indicator if no events
    if (updatedSlots.length === 0) {
        renderCalendar(new Date(dateStr).getMonth(), new Date(dateStr).getFullYear());
    }
    
    // Update dashboard
    updateDashboard();
    
    // Update upcoming events
    updateUpcomingEvents();
    
    // Update reminder count
    updateReminderCount();
}

// Modals
function setupModals() {
    const closeButtons = document.querySelectorAll('.close-modal');
    const modals = document.querySelectorAll('.modal');
    
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.classList.remove('active');
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Reminder button
    document.getElementById('reminder-btn').addEventListener('click', function() {
        loadReminders();
        document.getElementById('reminder-modal').classList.add('active');
    });
    
    // Sub-activities
    document.getElementById('add-sub-activity').addEventListener('click', function() {
        const input = document.getElementById('new-sub-activity');
        const text = input.value.trim();
        
        if (text) {
            const activityId = document.getElementById('sub-activities-modal').getAttribute('data-activity-id');
            const category = document.getElementById('sub-activities-modal').getAttribute('data-category');
            
            addSubActivity(activityId, category, text);
            input.value = '';
        }
    });
    
    document.querySelectorAll('.close-sub-activities').forEach(button => {
        button.addEventListener('click', function() {
            document.getElementById('sub-activities-modal').classList.remove('active');
        });
    });
    
    // Add health activity buttons
    document.getElementById('add-morning-activity').addEventListener('click', function() {
        openAddHealthActivityModal('morning');
    });
    
    document.getElementById('add-evening-activity').addEventListener('click', function() {
        openAddHealthActivityModal('evening');
    });
    
    // Save health activity
    document.getElementById('save-health-activity').addEventListener('click', function() {
        saveHealthActivity();
    });
    
    // Cancel health activity
    document.getElementById('cancel-health-activity').addEventListener('click', function() {
        document.getElementById('add-health-activity-modal').classList.remove('active');
    });
    
    // Notification dismiss
    document.getElementById('dismiss-notification').addEventListener('click', function() {
        document.getElementById('notification').classList.remove('active');
        document.getElementById('alarm-sound').pause();
        document.getElementById('alarm-sound').currentTime = 0;
    });
}

function openAddHealthActivityModal(category) {
    const modal = document.getElementById('add-health-activity-modal');
    const titleElement = document.getElementById('health-activity-modal-title');
    
    // Set modal data
    modal.setAttribute('data-category', category);
    titleElement.textContent = `Add ${category.charAt(0).toUpperCase() + category.slice(1)} Activity`;
    
    // Reset form
    document.getElementById('health-activity-title').value = '';
    document.getElementById('health-activity-description').value = '';
    document.getElementById('health-activity-reminder').checked = true;
    
    // Show modal
    modal.classList.add('active');
}

function saveHealthActivity() {
    const modal = document.getElementById('add-health-activity-modal');
    const category = modal.getAttribute('data-category');
    const title = document.getElementById('health-activity-title').value.trim();
    const description = document.getElementById('health-activity-description').value.trim();
    const setReminder = document.getElementById('health-activity-reminder').checked;
    
    if (!title) {
        alert('Please enter a title');
        return;
    }
    
    const today = new Date().toISOString().split('T')[0];
    const healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
    
    // Create new activity
    const newActivity = {
        id: `${category}_${Date.now()}`,
        title,
        description,
        category,
        completed: false,
        date: today
    };
    
    // Add to list
    healthActivities.push(newActivity);
    
    // Save to local storage
    localStorage.setItem(`health_${today}`, JSON.stringify(healthActivities));
    
    // Close modal
    modal.classList.remove('active');
    
    // Reload health activities
    loadHealthActivities();
    
    // Set reminder if needed
    if (setReminder) {
        const reminderTime = category === 'morning' ? '08:00' : '19:00';
        setAlarm(today, reminderTime, `Health Activity: ${title}`, 'health', '0');
    }
}

// Health Tracker
function setupHealthTracker() {
    const completeAllMorningBtn = document.getElementById('complete-morning');
    const completeAllEveningBtn = document.getElementById('complete-evening');
    
    // Load health activities
    loadHealthActivities();
    
    // Complete all morning activities
    completeAllMorningBtn.addEventListener('click', function() {
        const today = new Date().toISOString().split('T')[0];
        const healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
        
        const updatedActivities = healthActivities.map(activity => 
            activity.category === 'morning' ? { ...activity, completed: true } : activity
        );
        
        localStorage.setItem(`health_${today}`, JSON.stringify(updatedActivities));
        
        // Reload health activities
        loadHealthActivities();
    });
    
    // Complete all evening activities
    completeAllEveningBtn.addEventListener('click', function() {
        const today = new Date().toISOString().split('T')[0];
        const healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
        
        const updatedActivities = healthActivities.map(activity => 
            activity.category === 'evening' ? { ...activity, completed: true } : activity
        );
        
        localStorage.setItem(`health_${today}`, JSON.stringify(updatedActivities));
        
        // Reload health activities
        loadHealthActivities();
    });
    
    // Initialize health charts
    initHealthCharts();
}

function loadHealthActivities() {
    const morningActivitiesContainer = document.getElementById('morning-activities');
    const eveningActivitiesContainer = document.getElementById('evening-activities');
    const today = new Date().toISOString().split('T')[0];
    
    // Get stored activities or initialize
    let healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
    
    if (healthActivities.length === 0) {
        // Initialize with default activities
        const morningActivities = [
            { id: 'm1', title: 'Drink a glass of water', category: 'morning', description: 'Start your day hydrated' },
            { id: 'm2', title: '10-minute stretching', category: 'morning', description: 'Improve flexibility and circulation' },
            { id: 'm3', title: 'Healthy breakfast', category: 'morning', description: 'Fuel your body for the day' },
            { id: 'm4', title: 'Take vitamins', category: 'morning', description: 'Support your immune system' },
            { id: 'm5', title: '5-minute meditation', category: 'morning', description: 'Center yourself for the day ahead' }
        ];
        
        const eveningActivities = [
            { id: 'e1', title: '30-minute exercise', category: 'evening', description: 'Stay active and healthy' },
            { id: 'e2', title: 'Eat vegetables with dinner', category: 'evening', description: 'Get essential nutrients' },
            { id: 'e3', title: 'No screen time before bed', category: 'evening', description: 'Improve sleep quality' },
            { id: 'e4', title: '8 glasses of water completed', category: 'evening', description: 'Stay hydrated throughout the day' },
            { id: 'e5', title: 'Stretch before bed', category: 'evening', description: 'Relax your muscles for better sleep' }
        ];
        
        healthActivities = [
            ...morningActivities.map(a => ({ ...a, completed: false, date: today })),
            ...eveningActivities.map(a => ({ ...a, completed: false, date: today }))
        ];
        
        localStorage.setItem(`health_${today}`, JSON.stringify(healthActivities));
    }
    
    // Clear containers
    morningActivitiesContainer.innerHTML = '';
    eveningActivitiesContainer.innerHTML = '';
    
    // Filter activities by category
    const morningActivitiesList = healthActivities.filter(a => a.category === 'morning');
    const eveningActivitiesList = healthActivities.filter(a => a.category === 'evening');
    
    // Render morning activities
    morningActivitiesList.forEach(activity => {
        const activityElement = createHealthActivityElement(activity);
        morningActivitiesContainer.appendChild(activityElement);
    });
    
    // Render evening activities
    eveningActivitiesList.forEach(activity => {
        const activityElement = createHealthActivityElement(activity);
        eveningActivitiesContainer.appendChild(activityElement);
    });
    
    // Update health stats
    updateHealthStats();
}

function createHealthActivityElement(activity) {
    const activityElement = document.createElement('div');
    activityElement.className = `health-activity ${activity.category}${activity.completed ? ' completed' : ''}`;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'health-activity-checkbox';
    checkbox.checked = activity.completed;
    checkbox.addEventListener('change', function() {
        toggleHealthActivity(activity.id);
    });
    
    const content = document.createElement('div');
    content.className = 'health-activity-content';
    
    const title = document.createElement('div');
    title.className = 'health-activity-title';
    title.textContent = activity.title;
    
    const details = document.createElement('div');
    details.className = 'health-activity-details';
    details.textContent = activity.description || 'Click to view sub-activities';
    
    content.appendChild(title);
    content.appendChild(details);
    
    activityElement.appendChild(checkbox);
    activityElement.appendChild(content);
    
    // Open sub-activities modal on click
    activityElement.addEventListener('click', function(e) {
        if (e.target !== checkbox) {
            openSubActivitiesModal(activity.id, activity.category, activity.title);
        }
    });
    
    return activityElement;
}

function toggleHealthActivity(id) {
    const today = new Date().toISOString().split('T')[0];
    const healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
    
    const updatedActivities = healthActivities.map(activity => 
        activity.id === id ? { ...activity, completed: !activity.completed } : activity
    );
    
    localStorage.setItem(`health_${today}`, JSON.stringify(updatedActivities));
    
    // Update health stats
    updateHealthStats();
    
    // Update health streak
    updateHealthStreak();
    
    // Reload health activities
    loadHealthActivities();
}

function updateHealthStats() {
    const today = new Date().toISOString().split('T')[0];
    const healthActivities = JSON.parse(localStorage.getItem(`health_${today}`) || '[]');
    
    // Filter activities by category
    const morningActivities = healthActivities.filter(a => a.category === 'morning');
    const eveningActivities = healthActivities.filter(a => a.category === 'evening');
    
    // Calculate completion rates
    const morningCompletionRate = morningActivities.length > 0
        ? Math.round((morningActivities.filter(a => a.completed).length / morningActivities.length) * 100)
        : 0;
    
    const eveningCompletionRate = eveningActivities.length > 0
        ? Math.round((eveningActivities.filter(a => a.completed).length / eveningActivities.length) * 100)
        : 0;
    
    const overallCompletionRate = healthActivities.length > 0
        ? Math.round((healthActivities.filter(a => a.completed).length / healthActivities.length) * 100)
        : 0;
    
    // Update UI
    document.getElementById('morning-progress').textContent = `${morningCompletionRate}%`;
    document.getElementById('morning-progress-bar').style.width = `${morningCompletionRate}%`;
    document.getElementById('evening-progress').textContent = `${eveningCompletionRate}%`;
    document.getElementById('evening-progress-bar').style.width = `${eveningCompletionRate}%`;
    document.getElementById('health-progress').textContent = `${overallCompletionRate}%`;
    document.getElementById('health-progress-bar').style.width = `${overallCompletionRate}%`;
    document.getElementById('health-completed').textContent = healthActivities.filter(a => a.completed).length;
    document.getElementById('health-total').textContent = healthActivities.length;
    
    // Update health streak
    updateHealthStreak();
}

function updateHealthStreak() {
    let streak = 0;
    const today = new Date();
    
    // Check previous days
    for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        const savedActivities = localStorage.getItem(`health_${dateStr}`);
        if (!savedActivities) break;
        
        const activities = JSON.parse(savedActivities);
        const morningCompleted = activities
            .filter(a => a.category === 'morning')
            .every(a => a.completed);
        
        const eveningCompleted = activities
            .filter(a => a.category === 'evening')
            .every(a => a.completed);
        
        if (morningCompleted && eveningCompleted) {
            streak++;
        } else {
            break;
        }
    }
    
    // Update UI
    document.getElementById('health-streak').textContent = streak;
    document.getElementById('health-streak-progress').style.width = `${streak > 30 ? 100 : (streak / 30) * 100}%`;
    document.getElementById('health-streak-desc').textContent = streak > 0
        ? `You've maintained your health routine for ${streak} days!`
        : 'Start your health streak today!';
}

function openSubActivitiesModal(activityId, category, title) {
    const modal = document.getElementById('sub-activities-modal');
    const titleElement = document.getElementById('sub-activity-title');
    const listElement = document.getElementById('sub-activities-list');
    
    // Set modal data
    modal.setAttribute('data-activity-id', activityId);
    modal.setAttribute('data-category', category);
    titleElement.textContent = title;
    
    // Load sub-activities
    loadSubActivities(activityId, category);
    
    // Show modal
    modal.classList.add('active');
}

function loadSubActivities(activityId, category) {
    const listElement = document.getElementById('sub-activities-list');
    const today = new Date().toISOString().split('T')[0];
    
    // Get sub-activities
    const subActivitiesKey = `subActivities_${today}_${activityId}`;
    const subActivities = JSON.parse(localStorage.getItem(subActivitiesKey) || '[]');
    
    // Clear list
    listElement.innerHTML = '';
    
    if (subActivities.length === 0) {
        // Add default sub-activities based on category
        let defaultSubActivities = [];
        
        if (category === 'morning') {
            if (activityId === 'm1') { // Drink water
                defaultSubActivities = [
                    { id: 'sm1', text: 'Drink water immediately after waking up', completed: false },
                    { id: 'sm2', text: 'Use a reusable water bottle', completed: false }
                ];
            } else if (activityId === 'm2') { // Stretching
                defaultSubActivities = [
                    { id: 'sm3', text: 'Stretch arms and shoulders', completed: false },
                    { id: 'sm4', text: 'Stretch legs and back', completed: false },
                    { id: 'sm5', text: 'Deep breathing exercises', completed: false }
                ];
            }
        } else if (category === 'evening') {
            if (activityId === 'e1') { // Exercise
                defaultSubActivities = [
                    { id: 'se1', text: 'Cardio workout', completed: false },
                    { id: 'se2', text: 'Strength training', completed: false },
                    { id: 'se3', text: 'Cool down stretches', completed: false }
                ];
            }
        }
        
        // Save default sub-activities
        localStorage.setItem(subActivitiesKey, JSON.stringify(defaultSubActivities));
        
        // Use default sub-activities
        subActivities.push(...defaultSubActivities);
    }
    
    // Render sub-activities
    subActivities.forEach(subActivity => {
        const subActivityElement = document.createElement('div');
        subActivityElement.className = `sub-activity${subActivity.completed ? ' completed' : ''}`;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'sub-activity-checkbox';
        checkbox.checked = subActivity.completed;
        checkbox.addEventListener('change', function() {
            toggleSubActivity(activityId, subActivity.id);
        });
        
        const label = document.createElement('div');
        label.className = 'sub-activity-label';
        label.textContent = subActivity.text;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'sub-activity-delete';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            deleteSubActivity(activityId, subActivity.id);
        });
        
        subActivityElement.appendChild(checkbox);
        subActivityElement.appendChild(label);
        subActivityElement.appendChild(deleteBtn);
        
        listElement.appendChild(subActivityElement);
    });
}

function addSubActivity(activityId, category, text) {
    const today = new Date().toISOString().split('T')[0];
    const subActivitiesKey = `subActivities_${today}_${activityId}`;
    const subActivities = JSON.parse(localStorage.getItem(subActivitiesKey) || '[]');
    
    // Create new sub-activity
    const newSubActivity = {
        id: `s${Date.now()}`,
        text,
        completed: false
    };
    
    // Add to list
    subActivities.push(newSubActivity);
    
    // Save to local storage
    localStorage.setItem(subActivitiesKey, JSON.stringify(subActivities));
    
    // Reload sub-activities
    loadSubActivities(activityId, category);
}

function toggleSubActivity(activityId, subActivityId) {
    const today = new Date().toISOString().split('T')[0];
    const subActivitiesKey = `subActivities_${today}_${activityId}`;
    const subActivities = JSON.parse(localStorage.getItem(subActivitiesKey) || '[]');
    
    // Toggle completion
    const updatedSubActivities = subActivities.map(subActivity => 
        subActivity.id === subActivityId ? { ...subActivity, completed: !subActivity.completed } : subActivity
    );
    
    // Save to local storage
    localStorage.setItem(subActivitiesKey, JSON.stringify(updatedSubActivities));
    
    // Reload sub-activities
    loadSubActivities(activityId, document.getElementById('sub-activities-modal').getAttribute('data-category'));
}

function deleteSubActivity(activityId, subActivityId) {
    const today = new Date().toISOString().split('T')[0];
    const subActivitiesKey = `subActivities_${today}_${activityId}`;
    const subActivities = JSON.parse(localStorage.getItem(subActivitiesKey) || '[]');
    
    // Remove sub-activity
    const updatedSubActivities = subActivities.filter(subActivity => subActivity.id !== subActivityId);
    
    // Save to local storage
    localStorage.setItem(subActivitiesKey, JSON.stringify(updatedSubActivities));
    
    // Reload sub-activities
    loadSubActivities(activityId, document.getElementById('sub-activities-modal').getAttribute('data-category'));
}

function initHealthCharts() {
    // Health progress chart
    const healthCtx = document.getElementById('health-chart').getContext('2d');
    
    // Sample data
    const healthData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Morning Routine',
                data: [85, 90, 80, 100, 75, 95, 85],
                backgroundColor: 'rgba(251, 146, 60, 0.2)',
                borderColor: 'rgba(251, 146, 60, 1)',
                borderWidth: 2,
                tension: 0.4
            },
            {
                label: 'Evening Routine',
                data: [70, 85, 75, 90, 80, 85, 75],
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 2,
                tension: 0.4
            }
        ]
    };
    
    // Create chart
    const healthChart = new Chart(healthCtx, {
        type: 'line',
        data: healthData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
    
    // Weekly health chart
    const weeklyHealthCtx = document.getElementById('weekly-health-chart').getContext('2d');
    
    const weeklyHealthData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Overall Health',
                data: [78, 82, 76, 85, 80, 88, 75],
                backgroundColor: 'rgba(34, 197, 94, 0.2)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 2,
                tension: 0.4
            }
        ]
    };
    
    const weeklyHealthChart = new Chart(weeklyHealthCtx, {
        type: 'line',
        data: weeklyHealthData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
    
    // Monthly health chart
    const monthlyHealthCtx = document.getElementById('monthly-health-chart').getContext('2d');
    
    const monthlyHealthData = {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [
            {
                label: 'Overall Health',
                data: [75, 82, 85, 80],
                backgroundColor: 'rgba(34, 197, 94, 0.2)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 2,
                tension: 0.4
            }
        ]
    };
    
    const monthlyHealthChart = new Chart(monthlyHealthCtx, {
        type: 'line',
        data: monthlyHealthData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Dashboard
function setupDashboard() {
    // Update dashboard
    updateDashboard();
    
    // Initialize charts
    initCharts();
    
    // Update streak
    updateStreak();
}

function updateDashboard() {
    // Get all items from local storage
    const allItems = getAllTasks();
    const now = new Date();
    
    // Calculate completion rate
    const completedItems = allItems.filter(item => {
        const itemTime = new Date(item.date + 'T' + item.startTime);
        return item.completed || itemTime < now;
    });
    const completionRate = allItems.length > 0 ? Math.round((completedItems.length / allItems.length) * 100) : 0;
    
    // Update UI
    document.getElementById('completion-rate').textContent = `${completionRate}%`;
    document.getElementById('completion-progress').style.width = `${completionRate}%`;
    document.getElementById('completed-tasks').textContent = completedItems.length;
    document.getElementById('total-tasks').textContent = allItems.length;
    
    // Today's progress
    const today = new Date().toISOString().split('T')[0];
    const todayItems = allItems.filter(item => item.date === today);
    const todayCompleted = todayItems.filter(item => {
        const itemTime = new Date(item.date + 'T' + item.startTime);
        return item.completed || itemTime < now;
    });
    const todayProgress = todayItems.length > 0 ? Math.round((todayCompleted.length / todayItems.length) * 100) : 0;
    
    document.getElementById('today-progress').textContent = `${todayProgress}%`;
    document.getElementById('today-progress-bar').style.width = `${todayProgress}%`;
    document.getElementById('today-completed').textContent = todayCompleted.length;
    document.getElementById('today-total').textContent = todayItems.length;
    
    // Productivity score
    const productivityScore = calculateProductivityScore(allItems);
    document.getElementById('productivity-score').textContent = productivityScore;
    document.getElementById('productivity-progress').style.width = `${productivityScore}%`;
    
    // Display all items in the dashboard
    const recentTasksContainer = document.getElementById('recent-tasks');
    recentTasksContainer.innerHTML = '';
    
    // Sort items by date (most recent first)
    const sortedItems = [...allItems].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (sortedItems.length > 0) {
        sortedItems.forEach(item => {
            const itemTime = new Date(item.date + 'T' + item.startTime);
            const isPastItem = itemTime < now;
            const isCompleted = item.completed || isPastItem;
            
            const itemRow = document.createElement('div');
            itemRow.className = 'table-row';
            
            itemRow.innerHTML = `
                <div class="table-cell">
                    <i class="fas ${item.type === 'event' ? 'fa-calendar' : 
                                   item.type === 'birthday' ? 'fa-birthday-cake' : 
                                   'fa-tasks'}"></i>
                    ${item.title}
                </div>
                <div class="table-cell">${formatDate(item.date)} ${item.startTime}</div>
                <div class="table-cell">
                    <div class="task-status ${isCompleted ? 'completed' : 'pending'}">
                        ${isCompleted ? 'Completed' : 'Pending'}
                    </div>
                </div>
                <div class="table-cell">
                    <div class="task-actions">
                        ${!isCompleted ? `
                            <button class="btn btn-sm btn-outline complete-task" data-date="${item.date}" data-id="${item.id}">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-outline delete-task" data-date="${item.date}" data-id="${item.id}">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            `;
            
            recentTasksContainer.appendChild(itemRow);
        });
        
        // Add event listeners to task actions
        document.querySelectorAll('.complete-task').forEach(button => {
            button.addEventListener('click', function() {
                const date = this.getAttribute('data-date');
                const id = this.getAttribute('data-id');
                toggleTaskCompletion(date, id);
            });
        });
        
        document.querySelectorAll('.delete-task').forEach(button => {
            button.addEventListener('click', function() {
                const date = this.getAttribute('data-date');
                const id = this.getAttribute('data-id');
                deleteTimeSlot(date, id);
            });
        });
    } else {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = '<i class="fas fa-tasks"></i><p>No items found</p>';
        recentTasksContainer.appendChild(emptyState);
    }
    
    // Update charts
    updateCharts();
}

function calculateProductivityScore(items) {
    if (items.length === 0) return 0;
    
    // Base score from completion rate
    const completedItems = items.filter(item => item.completed);
    const completionRate = completedItems.length / items.length;
    
    // Bonus for completing items on time
    const onTimeCompletions = completedItems.filter(item => {
        const itemDate = new Date(item.date);
        const completionDate = new Date(); // Assuming completion is today
        return itemDate >= completionDate;
    });
    
    const onTimeRate = completedItems.length > 0 ? onTimeCompletions.length / completedItems.length : 0;
    
    // Final score (weighted average)
    const score = Math.round((completionRate * 70) + (onTimeRate * 30));
    
    return score;
}

function getAllTasks() {
    const items = [];
    const today = new Date();
    
    // Check last 30 days for all types of items
    for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        const savedItems = localStorage.getItem(`timeSlots_${dateStr}`);
        if (savedItems) {
            const dateItems = JSON.parse(savedItems)
                .map(item => ({
                    ...item,
                    date: dateStr
                }));
            
            items.push(...dateItems);
        }
    }
    
    return items;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function updateStreak() {
    let streak = 0;
    const today = new Date();
    
    // Check previous days
    for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        const savedTasks = localStorage.getItem(`timeSlots_${dateStr}`);
        if (!savedTasks) break;
        
        const tasks = JSON.parse(savedTasks).filter(slot => slot.type === 'task');
        
        if (tasks.length > 0 && tasks.every(task => task.completed)) {
            streak++;
        } else {
            break;
        }
    }
    
    // Update UI
    document.getElementById('streak-count').textContent = streak;
    document.getElementById('dashboard-streak').textContent = `${streak} days`;
    
    // Update streak dots
    const streakDots = document.querySelectorAll('.streak-dot');
    streakDots.forEach((dot, index) => {
        dot.classList.toggle('active', index < streak);
    });
}

function initCharts() {
    // Weekly chart
    const weeklyCtx = document.getElementById('weekly-chart').getContext('2d');
    
    // Create dummy data
    const weekLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const tasksData = [5, 7, 4, 6, 8, 3, 6];
    const completedData = [4, 6, 3, 5, 7, 2, 4];
    
    const weeklyChart = new Chart(weeklyCtx, {
        type: 'bar',
        data: {
            labels: weekLabels,
            datasets: [
                {
                    label: 'Tasks',
                    data: tasksData,
                    backgroundColor: 'rgba(237, 246, 59, 0.5)',
                    borderColor: 'rgb(168, 246, 59)',
                    borderWidth: 1
                },
                {
                    label: 'Completed',
                    data: completedData,
                    backgroundColor: 'rgba(197, 34, 40, 0.5)',
                    borderColor: 'rgb(197, 34, 64)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Number of Tasks'
                    }
                }
            }
        }
    });
    
    // Monthly chart
    const monthlyCtx = document.getElementById('monthly-chart').getContext('2d');
    
    // Create dummy data
    const monthLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const productivityData = [65, 78, 82, 75];
    
    const monthlyChart = new Chart(monthlyCtx, {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [
                {
                    label: 'Productivity',
                    data: productivityData,
                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    borderColor: 'rgb(99, 102, 241)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Productivity Score'
                    },
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function updateCharts() {
    // This would update the charts with real data
    // For now, we're using dummy data initialized in initCharts()
}

function updateUpcomingEvents() {
    const upcomingEventsList = document.getElementById('upcoming-events-list');
    upcomingEventsList.innerHTML = '';

    // Get all items from localStorage
    const allItems = [];
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const now = new Date();
    
    // Get items for today and next 7 days
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const items = JSON.parse(localStorage.getItem(`timeSlots_${dateStr}`) || '[]');
        allItems.push(...items);
    }

    // Filter items that are upcoming (not completed and time is in the future)
    const upcomingItems = allItems.filter(item => {
        const itemTime = new Date(item.date + 'T' + item.startTime);
        return !item.completed && itemTime > now;
    });

    // Sort items by date and time
    upcomingItems.sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.startTime);
        const dateB = new Date(b.date + 'T' + b.startTime);
        return dateA - dateB;
    });

    if (upcomingItems.length === 0) {
        upcomingEventsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <p>No upcoming items</p>
            </div>
        `;
        return;
    }

    // Display all upcoming items
    upcomingItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = `event-item ${item.type}`;
        
        const itemDate = new Date(item.date);
        const formattedDate = formatDate(item.date);
        const formattedTime = item.startTime;

        itemElement.innerHTML = `
            <div class="event-icon">
                <i class="fas ${item.type === 'event' ? 'fa-calendar' : 
                               item.type === 'birthday' ? 'fa-birthday-cake' : 
                               'fa-tasks'}"></i>
            </div>
            <div class="event-content">
                <div class="event-title">${item.title}</div>
                <div class="event-time">${formattedDate} at ${formattedTime}</div>
                ${item.location ? `<div class="event-location"><i class="fas fa-map-marker-alt"></i> ${item.location}</div>` : ''}
                ${item.description ? `<div class="event-description">${item.description}</div>` : ''}
            </div>
        `;

        upcomingEventsList.appendChild(itemElement);
    });
}

// Reminders
function setupReminders() {
    // Set up reminder count badge
    updateReminderCount();
}

function loadReminders() {
    const remindersContainer = document.getElementById('reminders-list');
    const noRemindersElement = document.getElementById('no-reminders');
    
    // Clear container
    remindersContainer.innerHTML = '';
    
    // Get all reminders
    const reminders = getAllReminders();
    
    if (reminders.length > 0) {
        noRemindersElement.style.display = 'none';
        
        reminders.forEach(reminder => {
            const reminderElement = document.createElement('div');
            reminderElement.className = 'reminder-item';
            
            reminderElement.innerHTML = `
                <div class="reminder-info">
                    <div class="reminder-title">${reminder.title}</div>
                    <div class="reminder-time">
                        <i class="fas fa-clock"></i>
                        <span>${formatDate(reminder.date)}, ${reminder.time}</span>
                    </div>
                </div>
                <div class="reminder-actions">
                    <button class="btn btn-sm btn-outline delete-reminder" data-id="${reminder.id}">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
            
            remindersContainer.appendChild(reminderElement);
        });
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-reminder').forEach(button => {
            button.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                removeAlarm(id);
                loadReminders();
                updateReminderCount();
            });
        });
    } else {
        noRemindersElement.style.display = 'flex';
    }
}

function getAllReminders() {
    const remindersStr = localStorage.getItem('reminders');
    return remindersStr ? JSON.parse(remindersStr) : [];
}

function updateReminderCount() {
    const reminders = getAllReminders();
    const count = reminders.length;
    
    document.getElementById('reminder-count').textContent = count;
    document.getElementById('reminder-btn').classList.toggle('has-reminders', count > 0);
}

function setAlarm(date, time, title, type) {
    const reminders = getAllReminders();
    const now = new Date();
    
    // Create alarm time
    const alarmTime = new Date(date);
    const [hours, minutes] = time.split(':').map(Number);
    alarmTime.setHours(hours, minutes, 0, 0);
    
    // Only add future alarms
    if (alarmTime > now) {
        const reminder = {
            id: Date.now().toString(),
            date,
            time,
            title,
            type,
            alarmTime: alarmTime.toISOString()
        };
        
        reminders.push(reminder);
        localStorage.setItem('reminders', JSON.stringify(reminders));
        
        // Update reminder count
        updateReminderCount();
        
        // Log for debugging
        console.log('Alarm set for:', alarmTime.toLocaleString());
    }
}

function removeAlarm(id) {
    const reminders = getAllReminders();
    const updatedReminders = reminders.filter(reminder => reminder.id !== id);
    
    localStorage.setItem('reminders', JSON.stringify(updatedReminders));
    
    // Update reminder count
    updateReminderCount();
}

function checkAlarms() {
    const reminders = getAllReminders();
    const now = new Date();
    
    // Check for reminders that are due
    const dueReminders = reminders.filter(reminder => {
        const alarmTime = new Date(reminder.alarmTime);
        const diffMs = alarmTime - now;
        return diffMs >= 0 && diffMs <= 1000; // Within the next second
    });
    
    if (dueReminders.length > 0) {
        // Show notification for each due reminder
        dueReminders.forEach(reminder => {
            showNotification(reminder);
        });
        
        // Remove triggered reminders
        const updatedReminders = reminders.filter(reminder => {
            const alarmTime = new Date(reminder.alarmTime);
            return alarmTime > now;
        });
        
        localStorage.setItem('reminders', JSON.stringify(updatedReminders));
        
        // Update reminder count
        updateReminderCount();
    }
}

function showNotification(reminder) {
    const notification = document.getElementById('notification');
    const notificationTitle = document.getElementById('notification-title');
    const notificationMessage = document.getElementById('notification-message');
    const alarmSound = document.getElementById('alarm-sound');
    
    // Set notification content
    notificationTitle.textContent = reminder.title;
    notificationMessage.textContent = `It's time for your ${reminder.type}!`;
    
    // Show notification
    notification.classList.add('active');
    
    // Get alarm duration from settings
    const duration = parseInt(document.getElementById('alarm-duration-select').value) * 1000; // Convert to milliseconds
    
    // Play sound if enabled
    const soundsEnabled = document.getElementById('notification-sounds').checked;
    if (soundsEnabled) {
        const selectedSound = document.getElementById('alarm-sound-select').value;
        alarmSound.src = getAlarmSoundUrl(selectedSound);
        
        try {
            // Set the audio to loop
            alarmSound.loop = true;
            alarmSound.play();
            
            // Stop the sound after the selected duration
            setTimeout(() => {
                alarmSound.loop = false;
                alarmSound.pause();
                alarmSound.currentTime = 0;
                // Also hide the notification when sound stops
                notification.classList.remove('active');
            }, duration);
        } catch (error) {
            console.error('Error playing alarm sound:', error);
        }
    } else {
        // If sound is disabled, just show notification for the duration
        setTimeout(() => {
            notification.classList.remove('active');
        }, duration);
    }
}

function getAlarmSoundUrl(sound) {
    const sounds = {
        default: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
        gentle: 'https://assets.mixkit.co/active_storage/sfx/209/209-preview.mp3',
        nature: 'https://assets.mixkit.co/active_storage/sfx/2526/2526-preview.mp3',
        digital: 'https://assets.mixkit.co/active_storage/sfx/1862/1862-preview.mp3',
        urgent: 'https://assets.mixkit.co/active_storage/sfx/2867/2867-preview.mp3'
    };
    
    return sounds[sound] || sounds.default;
}

// Settings
function setupSettings() {
    // Set up notification sound toggle
    const notificationSoundsToggle = document.getElementById('notification-sounds');
    notificationSoundsToggle.checked = localStorage.getItem('notificationSounds') !== 'false';
    
    notificationSoundsToggle.addEventListener('change', function() {
        localStorage.setItem('notificationSounds', this.checked);
    });
    
    // Set up time format toggle
    const timeFormatToggle = document.getElementById('time-format');
    timeFormatToggle.checked = localStorage.getItem('timeFormat') === '24h';
    
    timeFormatToggle.addEventListener('change', function() {
        localStorage.setItem('timeFormat', this.checked ? '24h' : '12h');
    });
    
    // Set up week start toggle
    const weekStartToggle = document.getElementById('week-start');
    weekStartToggle.checked = localStorage.getItem('weekStart') === 'monday';
    
    weekStartToggle.addEventListener('change', function() {
        localStorage.setItem('weekStart', this.checked ? 'monday' : 'sunday');
    });
    
    // Set up desktop notifications toggle
    const desktopNotificationsToggle = document.getElementById('desktop-notifications');
    desktopNotificationsToggle.checked = localStorage.getItem('desktopNotifications') !== 'false';
    
    desktopNotificationsToggle.addEventListener('change', function() {
        localStorage.setItem('desktopNotifications', this.checked);
        
        if (this.checked && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }
    });
    
    // Set up dark mode toggle
    const darkModeToggle = document.getElementById('dark-mode');
    darkModeToggle.checked = localStorage.getItem('theme') === 'dark';
    
    darkModeToggle.addEventListener('change', function() {
        localStorage.setItem('theme', this.checked ? 'dark' : 'light');
        document.body.className = this.checked ? 'dark-theme' : 'light-theme';
        
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.innerHTML = this.checked 
            ? '<i class="fas fa-sun"></i><span>Light Mode</span>' 
            : '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    });
    
    // Set up theme color options
    const colorOptions = document.querySelectorAll('.color-option');
    const storedColor = localStorage.getItem('themeColor') || 'blue';
    
    colorOptions.forEach(option => {
        if (option.getAttribute('data-color') === storedColor) {
            option.classList.add('active');
        }
        
        option.addEventListener('click', function() {
            const color = this.getAttribute('data-color');
            
            // Remove active class from all options
            colorOptions.forEach(opt => opt.classList.remove('active'));
            
            // Add active class to selected option
            this.classList.add('active');
            
            // Store selected color
            localStorage.setItem('themeColor', color);
            
            // Apply color theme
            document.documentElement.style.setProperty('--primary', getColorValue(color));
        });
    });
    
    // Apply stored color
    document.documentElement.style.setProperty('--primary', getColorValue(storedColor));
    
    // Set up font size options
    const fontSizeOptions = document.querySelectorAll('.font-size-option');
    const storedFontSize = localStorage.getItem('fontSize') || 'medium';
    
    fontSizeOptions.forEach(option => {
        if (option.getAttribute('data-size') === storedFontSize) {
            option.classList.add('active');
        }
        
        option.addEventListener('click', function() {
            const size = this.getAttribute('data-size');
            
            // Remove active class from all options
            fontSizeOptions.forEach(opt => opt.classList.remove('active'));
            
            // Add active class to selected option
            this.classList.add('active');
            
            // Store selected size
            localStorage.setItem('fontSize', size);
            
            // Apply font size
            document.documentElement.style.fontSize = getFontSizeValue(size);
        });
    });
    
    // Apply stored font size
    document.documentElement.style.fontSize = getFontSizeValue(storedFontSize);
    
    // Set up backup frequency dropdown
    const backupFrequencySelect = document.getElementById('backup-frequency');
    backupFrequencySelect.value = localStorage.getItem('backupFrequency') || 'weekly';
    
    backupFrequencySelect.addEventListener('change', function() {
        localStorage.setItem('backupFrequency', this.value);
    });
    
    // Set up export button
    document.querySelector('.settings-option .btn-outline').addEventListener('click', function() {
        exportData();
    });
    
    // Set up clear button
    document.querySelector('.settings-option .btn-danger').addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
            clearAllData();
        }
    });
    
    // Add alarm sound selection feature
    setupAlarmSoundSelection();
}

function setupAlarmSoundSelection() {
    // Create a container for alarm sound selection
    const soundSettingsOption = document.createElement('div');
    soundSettingsOption.className = 'settings-option';
    
    // Get the first settings section
    const settingsSection = document.querySelector('.settings-options');
    
    // Create the HTML content for the alarm sound selection
    soundSettingsOption.innerHTML = `
        <div class="settings-option-label">
            <i class="fas fa-volume-up"></i>
            <span>Alarm Sound</span>
        </div>
        <select id="alarm-sound-select" class="settings-select">
            <option value="default">Default Alarm</option>
            <option value="gentle">Gentle Chime</option>
            <option value="nature">Nature Sounds</option>
            <option value="digital">Digital Beep</option>
            <option value="urgent">Urgent Alert</option>
        </select>
    `;
    
    // Insert after notification sounds option
    settingsSection.insertBefore(soundSettingsOption, document.querySelector('.settings-option:nth-child(2)'));
    
    // Setup the alarm sound selector
    const alarmSoundSelect = document.getElementById('alarm-sound-select');
    alarmSoundSelect.value = localStorage.getItem('selectedAlarmSound') || 'default';
    
    alarmSoundSelect.addEventListener('change', function() {
        localStorage.setItem('selectedAlarmSound', this.value);
        
        // Play a preview of the selected sound
        const alarmSound = document.getElementById('alarm-sound');
        alarmSound.src = getAlarmSoundUrl(this.value);
        alarmSound.play();
        
        // Stop after 2 seconds
        setTimeout(() => {
            alarmSound.pause();
            alarmSound.currentTime = 0;
        }, 10000);
    });
}

function getColorValue(color) {
    const colors = {
        blue: '#3b82f6',
        green: '#10b981',
        purple: '#8b5cf6',
        pink: '#ec4899',
        orange: '#f97316'
    };
    
    return colors[color] || colors.blue;
}

function getFontSizeValue(size) {
    const sizes = {
        small: '14px',
        medium: '16px',
        large: '18px'
    };
    
    return sizes[size] || sizes.medium;
}

function exportData() {
    // Collect all data from localStorage
    const data = {};
    
    // Get all keys in localStorage
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        data[key] = localStorage.getItem(key);
    }
    
    // Convert to JSON
    const jsonData = JSON.stringify(data, null, 2);
    
    // Create a downloadable file
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Create download link
    const a = document.createElement('a');
    const date = new Date().toISOString().split('T')[0];
    a.href = url;
    a.download = `taskflow_backup_${date}.json`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function clearAllData() {
    localStorage.clear();
    alert('All data has been cleared. The page will now reload.');
    location.reload();
}

// Fix for daily report download
function downloadDailyReport() {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const formattedDate = today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    // Get tasks for today
    const tasks = JSON.parse(localStorage.getItem(`timeSlots_${dateStr}`) || '[]');
    const tasksByType = {
        event: tasks.filter(task => task.type === 'event'),
        task: tasks.filter(task => task.type === 'task'),
        birthday: tasks.filter(task => task.type === 'birthday')
    };
    
    // Get health activities for today
    const healthActivities = JSON.parse(localStorage.getItem(`health_${dateStr}`) || '[]');
    const healthByCategory = {
        morning: healthActivities.filter(activity => activity.category === 'morning'),
        evening: healthActivities.filter(activity => activity.category === 'evening')
    };
    
    // Create report content
    let reportContent = `# Daily Report for ${formattedDate}\n\n`;
    
    // Add tasks section
    reportContent += `## Tasks and Events\n\n`;
    
    if (tasks.length === 0) {
        reportContent += `No tasks or events scheduled for today.\n\n`;
    } else {
        // Events
        if (tasksByType.event.length > 0) {
            reportContent += `### Events\n\n`;
            tasksByType.event.forEach(event => {
                reportContent += `- ${event.title} (${event.startTime} - ${event.endTime})\n`;
                if (event.location) reportContent += `  Location: ${event.location}\n`;
                if (event.description) reportContent += `  ${event.description}\n`;
                reportContent += `\n`;
            });
        }
        
        // Tasks
        if (tasksByType.task.length > 0) {
            reportContent += `### Tasks\n\n`;
            tasksByType.task.forEach(task => {
                reportContent += `- [${task.completed ? 'x' : ' '}] ${task.title} (${task.startTime} - ${task.endTime})\n`;
                if (task.description) reportContent += `  ${task.description}\n`;
                reportContent += `\n`;
            });
            
            // Task completion stats
            const completedTasks = tasksByType.task.filter(task => task.completed);
            const completionRate = tasksByType.task.length > 0 
                ? Math.round((completedTasks.length / tasksByType.task.length) * 100) 
                : 0;
            
            reportContent += `**Task Completion: ${completedTasks.length}/${tasksByType.task.length} (${completionRate}%)**\n\n`;
        }
        
        // Birthdays
        if (tasksByType.birthday.length > 0) {
            reportContent += `### Birthdays\n\n`;
            tasksByType.birthday.forEach(birthday => {
                reportContent += `- ${birthday.title}\n`;
                if (birthday.description) reportContent += `  ${birthday.description}\n`;
                reportContent += `\n`;
            });
        }
    }
    
    // Add health section
    reportContent += `## Health Tracker\n\n`;
    
    if (healthActivities.length === 0) {
        reportContent += `No health activities tracked for today.\n\n`;
    } else {
        // Morning routine
        if (healthByCategory.morning.length > 0) {
            reportContent += `### Morning Routine\n\n`;
            healthByCategory.morning.forEach(activity => {
                reportContent += `- [${activity.completed ? 'x' : ' '}] ${activity.title}\n`;
                if (activity.description) reportContent += `  ${activity.description}\n`;
                reportContent += `\n`;
            });
            
            // Morning completion stats
            const completedMorning = healthByCategory.morning.filter(activity => activity.completed);
            const morningCompletionRate = healthByCategory.morning.length > 0 
                ? Math.round((completedMorning.length / healthByCategory.morning.length) * 100) 
                : 0;
            
            reportContent += `**Morning Routine Completion: ${morningCompletionRate}%**\n\n`;
        }
        
        // Evening routine
        if (healthByCategory.evening.length > 0) {
            reportContent += `### Evening Routine\n\n`;
            healthByCategory.evening.forEach(activity => {
                reportContent += `- [${activity.completed ? 'x' : ' '}] ${activity.title}\n`;
                if (activity.description) reportContent += `  ${activity.description}\n`;
                reportContent += `\n`;
            });
            
            // Evening completion stats
            const completedEvening = healthByCategory.evening.filter(activity => activity.completed);
            const eveningCompletionRate = healthByCategory.evening.length > 0 
                ? Math.round((completedEvening.length / healthByCategory.evening.length) * 100) 
                : 0;
            
            reportContent += `**Evening Routine Completion: ${eveningCompletionRate}%**\n\n`;
        }
        
        // Overall health stats
        const completedHealth = healthActivities.filter(activity => activity.completed);
        const healthCompletionRate = healthActivities.length > 0 
            ? Math.round((completedHealth.length / healthActivities.length) * 100) 
            : 0;
        
        reportContent += `**Overall Health Completion: ${healthCompletionRate}%**\n\n`;
    }
    
    // Create a downloadable file
    const blob = new Blob([reportContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    // Create download link
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily_report_${dateStr}.md`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Add download button event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Add event listeners to report download buttons in the health tab
    const reportButtons = document.querySelectorAll('.health-report-footer .btn');
    
    reportButtons.forEach(button => {
        button.addEventListener('click', function() {
            downloadDailyReport();
        });
    });
});

function initializeAppWithDemoData() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Initialize demo tasks
    const demoTasks = [
        {
            id: '1',
            startTime: '09:00',
            title: 'Morning Meeting',
            type: 'event',
            description: 'Team sync-up meeting',
            location: 'Conference Room A',
            completed: false,
            date: todayStr
        },
        {
            id: '2',
            startTime: '11:00',
            title: 'Project Deadline',
            type: 'task',
            description: 'Submit project documentation',
            completed: false,
            date: todayStr
        },
        {
            id: '3',
            startTime: '14:00',
            title: 'Client Call',
            type: 'event',
            description: 'Discuss project requirements',
            location: 'Online Meeting',
            completed: false,
            date: todayStr
        }
    ];
    
    // Save demo tasks to localStorage
    localStorage.setItem(`timeSlots_${todayStr}`, JSON.stringify(demoTasks));
    
    // Set alarms for demo tasks
    demoTasks.forEach(task => {
        setAlarm(todayStr, task.startTime, task.title, task.type);
    });
}
