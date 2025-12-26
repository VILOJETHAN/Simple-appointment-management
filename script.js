// Modal Logic
function openModal() {
  const modal = document.getElementById('modal');
  if (modal) {
    document.getElementById('appointmentId').value = '';
    document.getElementById('patientSelect').value = '';
    document.getElementById('doctorSelect').value = '';
    document.getElementById('hospitalSelect').value = '';
    document.getElementById('specialtySelect').value = '';
    document.getElementById('dateInput').value = '';
    document.getElementById('timeInput').value = '';
    document.getElementById('reasonInput').value = '';
    modal.classList.add('open');
  }
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.classList.remove('open');
}

// Close modal when clicking outside
window.onclick = function (event) {
  const modal = document.getElementById('modal');
  if (event.target == modal) {
    closeModal();
  }
}

// Data Storage Logic
const STORAGE_KEY = 'capminds_appointments';
const SIDEBAR_KEY = 'capminds_sidebar_collapsed';

function getAppointments() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function saveAppointment() {
  // Get values from inputs
  const idInput = document.getElementById('appointmentId');
  const patientSelect = document.getElementById('patientSelect');
  const doctorSelect = document.getElementById('doctorSelect');

  // Handle both select and potentially text (if I were to expand)
  const patient = patientSelect.value;
  const doctor = doctorSelect.value;
  const hospital = document.getElementById('hospitalSelect').value;
  const specialty = document.getElementById('specialtySelect').value;
  const date = document.getElementById('dateInput').value;
  const time = document.getElementById('timeInput').value;
  const reason = document.getElementById('reasonInput').value;

  // Basic Validation
  if (!patient || !doctor || !date || !time) {
    alert("Please fill in all required fields (Patient, Doctor, Date, Time).");
    return;
  }

  const appointments = getAppointments();

  // Check if updating
  if (idInput && idInput.value) {
    const id = parseInt(idInput.value);
    const index = appointments.findIndex(a => a.id === id);

    if (index > -1) {
      appointments[index] = {
        id,
        patient,
        doctor,
        hospital,
        specialty,
        date,
        time,
        reason
      };
      saveAppointments(appointments);
      alert("Appointment Updated!");
    }
  } else {
    // Create New
    const newAppointment = {
      id: Date.now(),
      patient,
      doctor,
      hospital,
      specialty,
      date,
      time,
      reason
    };
    appointments.push(newAppointment);
    saveAppointments(appointments);
    alert("Appointment Saved!");
  }

  closeModal();

  // Refresh page to show new data
  location.reload();
}

function editAppointment(id) {
  const appointments = getAppointments();
  const app = appointments.find(a => a.id === id);

  if (app) {
    const modal = document.getElementById('modal');
    if (modal) {
      // Populate fields
      document.getElementById('appointmentId').value = app.id;
      document.getElementById('patientSelect').value = app.patient;
      document.getElementById('doctorSelect').value = app.doctor;
      document.getElementById('hospitalSelect').value = app.hospital;
      document.getElementById('specialtySelect').value = app.specialty;
      document.getElementById('dateInput').value = app.date;
      document.getElementById('timeInput').value = app.time;
      document.getElementById('reasonInput').value = app.reason;

      modal.classList.add('open');
    }
  }
}



function deleteAppointment(id) {
  if (confirm("Are you sure you want to delete this appointment?")) {
    let appointments = getAppointments();
    appointments = appointments.filter(app => app.id !== id);
    saveAppointments(appointments);

    // Refresh based on current view
    if (document.getElementById('appointmentTableBody')) {
      renderDashboard();
    } else {
      renderCalendar(); // Refresh calendar if on calendar page
    }
  }
}


function copyAppointmentDetails(id) {
  const appointments = getAppointments();
  const app = appointments.find(a => a.id === id);

  if (app) {
    const textToCopy = `Patient: ${app.patient}\nDoctor: ${app.doctor}\nDate: ${app.date}\nTime: ${app.time}\nHospital: ${app.hospital}\nSpecialty: ${app.specialty}\nReason: ${app.reason}`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      alert("Appointment details copied to clipboard!");
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  }
}

// Sidebar Logic
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const icon = document.getElementById('toggleIcon');

  if (sidebar) {
    sidebar.classList.toggle('collapsed');

    // Update icon orientation or type if needed (optional)
    if (sidebar.classList.contains('collapsed')) {
      // Icon points right when collapsed (to expand)
      icon.src = 'icons/navbar-collapse-arrow-right.png';
      localStorage.setItem(SIDEBAR_KEY, 'true');
    } else {
      // Icon points left when expanded (to collapse)
      icon.src = 'icons/navbar-collapse-arrow-left.png';
      localStorage.setItem(SIDEBAR_KEY, 'false');
    }
  }
}

function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const icon = document.getElementById('toggleIcon');
  const isCollapsed = localStorage.getItem(SIDEBAR_KEY) === 'true';

  if (sidebar && isCollapsed) {
    sidebar.classList.add('collapsed');
    if (icon) {
      icon.src = 'icons/navbar-collapse-arrow-right.png';
    }
  }
}

// Dashboard Page Logic
function renderDashboard() {
  const tableBody = document.getElementById('appointmentTableBody');
  if (!tableBody) return; // Not on dashboard page

  let appointments = getAppointments();

  // FILTERING LOGIC
  const patientSearch = document.getElementById('patientSearch');
  const doctorSearch = document.getElementById('doctorSearch');
  const startDateInput = document.getElementById('startDate');
  const endDateInput = document.getElementById('endDate');

  if (patientSearch && patientSearch.value) {
    const term = patientSearch.value.toLowerCase();
    appointments = appointments.filter(a => a.patient.toLowerCase().includes(term));
  }

  if (doctorSearch && doctorSearch.value) {
    const term = doctorSearch.value.toLowerCase();
    appointments = appointments.filter(a => a.doctor.toLowerCase().includes(term));
  }

  if (startDateInput && startDateInput.value) {
    appointments = appointments.filter(a => a.date >= startDateInput.value);
  }

  if (endDateInput && endDateInput.value) {
    appointments = appointments.filter(a => a.date <= endDateInput.value);
  }


  tableBody.innerHTML = ''; // Clear existing rows

  if (appointments.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 20px;">No appointments found matching your criteria.</td></tr>';
    return;
  }

  appointments.forEach(app => {
    const row = document.createElement('tr');
    row.innerHTML = `
            <td><a href="#">${app.patient}</a></td>
            <td><a href="#">${app.doctor}</a></td>
            <td>${app.hospital || '-'}</td>
            <td>${app.specialty || '-'}</td>
            <td>${formatDate(app.date)}</td>
            <td>${app.time}</td>
            <td>
                <div class="action-icons">
                     <img src="icons/appointment-edit.png" class="action-icon" onclick="editAppointment(${app.id});" style="width: 16px; height: 16px;">
                    <img src="icons/appointment-delete.png" class="icon-delete" onclick="deleteAppointment(${app.id})">
                </div>
            </td>
        `;
    tableBody.appendChild(row);
  });
}

function initDashboardFilters() {
  const updateBtn = document.getElementById('updateFilterBtn');
  if (updateBtn) {
    updateBtn.addEventListener('click', renderDashboard);
  }
}

// ==========================================
// DYNAMIC CALENDAR LOGIC
// ==========================================

let currentCalendarDate = new Date(); // State for calendar navigation

function renderCalendar() {
  const calendarGrid = document.getElementById('calendarGrid');
  const monthDisplay = document.getElementById('currentMonthDisplay');

  if (!calendarGrid || !monthDisplay) return; // Not on calendar page

  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  // Update Header
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  monthDisplay.innerHTML = `<img src="icons/appointment-date-filter.svg" class="icon-img" style="margin-right:8px"> ${monthNames[month]} ${year}`;

  // Update Dropdown to match
  const monthSelect = document.getElementById('monthSelect');
  if (monthSelect) {
    monthSelect.value = month;
  }

  // Clear Grid
  calendarGrid.innerHTML = '';

  // Calculate dates
  const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Get Appointments for this month/year (optimization)
  const appointments = getAppointments();

  // 1. Padding days (previous month)
  // We don't really need to show them as active, just spacers
  for (let i = 0; i < firstDay; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-cell disabled';
    // Optional: show previous month dates faintly
    calendarGrid.appendChild(cell);
  }

  // 2. Actual days
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-cell';

    // Format YYYY-MM-DD for comparison
    // Note: Month is 0-indexed, so add 1. Pad with 0 if needed.
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cell.setAttribute('data-date', dateStr);

    const dateNumber = document.createElement('div');
    dateNumber.className = 'date-number';

    // If it's the 1st of the month, show month name like "Feb 1"
    if (day === 1) {
      dateNumber.textContent = `${monthNames[month].substring(0, 3)} 1`;
    } else {
      dateNumber.textContent = day;
    }
    cell.appendChild(dateNumber);

    // Inject Events
    const dailyApps = appointments.filter(app => app.date === dateStr);
    dailyApps.forEach(app => {
      const eventDiv = document.createElement('div');
      eventDiv.className = 'event-item';
      eventDiv.innerHTML = `
                <div class="event-header">
                     <img src="icons/patients.png" class="event-status-icon">
                     <span class="event-text">${app.patient} (Arrived) ${app.time}</span>
                </div>
                <div class="event-actions">
                    <img src="icons/appointment-edit.png" class="action-icon" onclick="editAppointment(${app.id}); event.stopPropagation();" title="Edit">
                    <img src="icons/appointment-delete.png" class="action-icon" onclick="deleteAppointment(${app.id}); event.stopPropagation();" title="Delete">
                    <i class="ri-file-add-line action-icon" onclick="copyAppointmentDetails(${app.id}); event.stopPropagation();" title="Copy Details"></i>
                </div>
            `;
      cell.appendChild(eventDiv);
    });

    calendarGrid.appendChild(cell);
  }

  // 3. Padding days (next month) to fill grid if we want a complete grid structure
  // Not strictly necessary unless we want fixed rows
}

function changeMonth(direction) {
  // direction: -1 (prev) or 1 (next)
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
  renderCalendar();
}

function goToToday() {
  currentCalendarDate = new Date();
  renderCalendar();
}

function initCalendarControls() {
  const prevBtn = document.getElementById('prevMonthBtn');
  const nextBtn = document.getElementById('nextMonthBtn');
  const todayBtn = document.getElementById('todayBtn');
  const monthSelect = document.getElementById('monthSelect');

  if (prevBtn) prevBtn.addEventListener('click', () => changeMonth(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => changeMonth(1));
  if (todayBtn) todayBtn.addEventListener('click', goToToday);

  if (monthSelect) {
    monthSelect.addEventListener('change', (e) => {
      const selectedMonth = parseInt(e.target.value);
      currentCalendarDate.setMonth(selectedMonth);
      renderCalendar();
    });
  }
}


// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  renderDashboard();
  initDashboardFilters();
  renderCalendar();
  initCalendarControls();
});

// Helper validation / formatting
function formatDate(dateString) {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'numeric', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}
