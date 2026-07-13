const API_BASE = 'http://127.0.0.1:8000';

// Global Helpers for Fetch
async function apiFetch(endpoint, method = 'GET', data = null) {
    const url = `${API_BASE}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || `HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Error on ${method} ${endpoint}:`, error);
        alert(`Error: ${error.message}`);
        throw error;
    }
}

// Format Date/Time helper
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Set active navigation link
function initNavigation() {
    const path = window.location.pathname;
    const page = path.split("/").pop();
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === page || (page === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// DOM Init
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    
    // Page Routing / Controller Execution
    if (document.getElementById('patient-form-card')) {
        initPatientsPage();
    } else if (document.getElementById('doctor-form-card')) {
        initDoctorsPage();
    } else if (document.getElementById('appointment-form-card')) {
        initAppointmentsPage();
    } else if (document.getElementById('record-form-card')) {
        initRecordsPage();
    } else if (document.getElementById('bill-form-card')) {
        initBillingPage();
    } else if (document.getElementById('dashboard-stats')) {
        initDashboardPage();
    }
});

// ==================== PATIENTS PAGE ====================
let editingPatientId = null;

async function initPatientsPage() {
    const form = document.getElementById('patient-form');
    const formTitle = document.getElementById('patient-form-title');
    const submitBtn = document.getElementById('patient-submit-btn');
    const cancelBtn = document.getElementById('patient-cancel-btn');
    const searchInput = document.getElementById('patient-search');
    
    // Load lists
    await loadPatientsList();
    
    // Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            patient_id: form.patient_id.value ? parseInt(form.patient_id.value) : null,
            patient_name: form.patient_name.value.trim(),
            age: form.age.value ? parseInt(form.age.value) : null,
            gender: form.gender.value,
            phone: form.phone.value.trim(),
            email: form.email.value.trim(),
            blood_group: form.blood_group.value,
            address: form.address.value.trim()
        };
        
        try {
            if (editingPatientId) {
                await apiFetch(`/patients/update/${editingPatientId}/`, 'PUT', payload);
                alert('Patient details updated successfully!');
            } else {
                await apiFetch('/patients/add/', 'POST', payload);
                alert('Patient registered successfully!');
            }
            resetPatientForm();
            await loadPatientsList();
        } catch (err) {
            // Error handled inside apiFetch
        }
    });
    
    // Cancel Edit
    cancelBtn.addEventListener('click', () => {
        resetPatientForm();
    });
    
    // Search
    searchInput.addEventListener('input', (e) => {
        filterTable('patients-table-body', e.target.value);
    });
}

async function loadPatientsList() {
    const tbody = document.getElementById('patients-table-body');
    tbody.innerHTML = '<tr><td colspan="8" class="text-center">Loading patients...</td></tr>';
    
    try {
        const patients = await apiFetch('/patients/');
        tbody.innerHTML = '';
        
        if (patients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No patients registered yet.</td></tr>';
            return;
        }
        
        patients.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${p.patient_id}</strong></td>
                <td>${p.patient_name}</td>
                <td>${p.age || '-'}</td>
                <td>${p.gender || '-'}</td>
                <td>${p.phone || '-'}</td>
                <td>${p.email || '-'}</td>
                <td><span class="badge badge-info">${p.blood_group || '-'}</span></td>
                <td>${p.address || '-'}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-secondary btn-sm" onclick="editPatient(${p.patient_id})">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deletePatient(${p.patient_id})">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Failed to load patients.</td></tr>';
    }
}

async function editPatient(id) {
    try {
        const patients = await apiFetch('/patients/');
        const p = patients.find(pat => pat.patient_id === id);
        if (!p) return;
        
        const form = document.getElementById('patient-form');
        form.patient_id.value = p.patient_id;
        form.patient_id.disabled = true; // Lock ID on edit
        form.patient_name.value = p.patient_name;
        form.age.value = p.age || '';
        form.gender.value = p.gender || '';
        form.phone.value = p.phone || '';
        form.email.value = p.email || '';
        form.blood_group.value = p.blood_group || '';
        form.address.value = p.address || '';
        
        editingPatientId = id;
        document.getElementById('patient-form-title').innerText = 'Edit Patient Details';
        document.getElementById('patient-submit-btn').innerText = 'Update Patient';
        document.getElementById('patient-cancel-btn').style.display = 'inline-flex';
    } catch (err) {
        alert('Failed to retrieve patient details.');
    }
}

async function deletePatient(id) {
    if (!confirm(`Are you sure you want to delete patient ID ${id}?`)) return;
    try {
        await apiFetch(`/patients/delete/${id}/`, 'DELETE');
        alert('Patient deleted successfully.');
        await loadPatientsList();
        if (editingPatientId === id) resetPatientForm();
    } catch (err) {
        // Error already handled
    }
}

function resetPatientForm() {
    const form = document.getElementById('patient-form');
    form.reset();
    form.patient_id.disabled = false;
    editingPatientId = null;
    document.getElementById('patient-form-title').innerText = 'Register New Patient';
    document.getElementById('patient-submit-btn').innerText = 'Register Patient';
    document.getElementById('patient-cancel-btn').style.display = 'none';
}


// ==================== DOCTORS PAGE ====================
let editingDoctorId = null;

async function initDoctorsPage() {
    const form = document.getElementById('doctor-form');
    const searchInput = document.getElementById('doctor-search');
    
    await loadDoctorsList();
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            doctor_id: form.doctor_id.value ? parseInt(form.doctor_id.value) : null,
            doctor_name: form.doctor_name.value.trim(),
            specialization: form.specialization.value.trim(),
            department: form.department.value,
            experience: form.experience.value ? parseInt(form.experience.value) : null,
            phone: form.phone.value.trim(),
            consultation_fee: form.consultation_fee.value ? parseFloat(form.consultation_fee.value) : 0
        };
        
        try {
            if (editingDoctorId) {
                await apiFetch(`/doctors/update/${editingDoctorId}/`, 'PUT', payload);
                alert('Doctor profile updated successfully!');
            } else {
                await apiFetch('/doctors/add/', 'POST', payload);
                alert('Doctor profile added successfully!');
            }
            resetDoctorForm();
            await loadDoctorsList();
        } catch (err) {
            // Handled
        }
    });
    
    document.getElementById('doctor-cancel-btn').addEventListener('click', () => {
        resetDoctorForm();
    });
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.profile-card');
        cards.forEach(card => {
            const name = card.querySelector('.profile-name').textContent.toLowerCase();
            const spec = card.querySelector('.profile-specialty').textContent.toLowerCase();
            const dept = card.querySelector('.profile-dept').textContent.toLowerCase();
            if (name.includes(query) || spec.includes(query) || dept.includes(query)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

async function loadDoctorsList() {
    const grid = document.getElementById('doctors-grid');
    grid.innerHTML = '<div class="text-center" style="grid-column:1/-1;">Loading doctors...</div>';
    
    try {
        const doctors = await apiFetch('/doctors/');
        grid.innerHTML = '';
        
        if (doctors.length === 0) {
            grid.innerHTML = '<div class="text-center" style="grid-column:1/-1;">No doctors registered yet.</div>';
            return;
        }
        
        doctors.forEach(d => {
            const card = document.createElement('div');
            card.className = 'profile-card';
            card.innerHTML = `
                <div class="avatar-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-user-round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>
                </div>
                <div class="profile-name">${d.doctor_name}</div>
                <div class="profile-specialty">${d.specialization}</div>
                <div class="profile-dept">${d.department}</div>
                
                <div class="profile-details">
                    <div class="detail-row">
                        <span>Doctor ID:</span>
                        <span>${d.doctor_id}</span>
                    </div>
                    <div class="detail-row">
                        <span>Experience:</span>
                        <span>${d.experience ? d.experience + ' Years' : '-'}</span>
                    </div>
                    <div class="detail-row">
                        <span>Contact:</span>
                        <span>${d.phone || '-'}</span>
                    </div>
                    <div class="detail-row">
                        <span>Consultation Fee:</span>
                        <span style="color: var(--primary); font-weight: 700;">₹${d.consultation_fee}</span>
                    </div>
                </div>
                
                <div class="btn-group" style="width:100%;">
                    <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="editDoctor(${d.doctor_id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteDoctor(${d.doctor_id})">Delete</button>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (err) {
        grid.innerHTML = '<div class="text-center text-danger" style="grid-column:1/-1;">Failed to load doctors list.</div>';
    }
}

async function editDoctor(id) {
    try {
        const doctors = await apiFetch('/doctors/');
        const d = doctors.find(doc => doc.doctor_id === id);
        if (!d) return;
        
        const form = document.getElementById('doctor-form');
        form.doctor_id.value = d.doctor_id;
        form.doctor_id.disabled = true;
        form.doctor_name.value = d.doctor_name;
        form.specialization.value = d.specialization;
        form.department.value = d.department;
        form.experience.value = d.experience || '';
        form.phone.value = d.phone || '';
        form.consultation_fee.value = d.consultation_fee || '';
        
        editingDoctorId = id;
        document.getElementById('doctor-form-title').innerText = 'Edit Doctor Profile';
        document.getElementById('doctor-submit-btn').innerText = 'Update Profile';
        document.getElementById('doctor-cancel-btn').style.display = 'inline-flex';
    } catch (err) {
        alert('Failed to retrieve doctor profile details.');
    }
}

async function deleteDoctor(id) {
    if (!confirm(`Are you sure you want to delete doctor profile ID ${id}?`)) return;
    try {
        await apiFetch(`/doctors/delete/${id}/`, 'DELETE');
        alert('Doctor profile deleted.');
        await loadDoctorsList();
        if (editingDoctorId === id) resetDoctorForm();
    } catch (err) {
        // Handled
    }
}

function resetDoctorForm() {
    const form = document.getElementById('doctor-form');
    form.reset();
    form.doctor_id.disabled = false;
    editingDoctorId = null;
    document.getElementById('doctor-form-title').innerText = 'Add New Doctor Profile';
    document.getElementById('doctor-submit-btn').innerText = 'Add Doctor';
    document.getElementById('doctor-cancel-btn').style.display = 'none';
}


// ==================== APPOINTMENTS PAGE ====================
let editingAppointmentId = null;

async function initAppointmentsPage() {
    const form = document.getElementById('appointment-form');
    const searchInput = document.getElementById('appointment-search');
    
    // Load Dropdowns & Appointments List
    await populateAppointmentDropdowns();
    await loadAppointmentsList();
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            appointment_id: form.appointment_id.value ? parseInt(form.appointment_id.value) : null,
            patient_name: form.patient_name.value,
            doctor_name: form.doctor_name.value,
            appointment_date: form.appointment_date.value,
            appointment_time: form.appointment_time.value,
            appointment_status: form.appointment_status.value
        };
        
        try {
            if (editingAppointmentId) {
                await apiFetch(`/appointments/update/${editingAppointmentId}/`, 'PUT', payload);
                alert('Appointment details updated successfully!');
            } else {
                await apiFetch('/appointments/add/', 'POST', payload);
                alert('Appointment booked successfully!');
            }
            resetAppointmentForm();
            await loadAppointmentsList();
        } catch (err) {
            // Handled
        }
    });
    
    document.getElementById('appointment-cancel-btn').addEventListener('click', () => {
        resetAppointmentForm();
    });
    
    searchInput.addEventListener('input', (e) => {
        filterTable('appointments-table-body', e.target.value);
    });
}

async function populateAppointmentDropdowns() {
    const patientSelect = document.getElementById('patient_name');
    const doctorSelect = document.getElementById('doctor_name');
    
    patientSelect.innerHTML = '<option value="">-- Select Patient --</option>';
    doctorSelect.innerHTML = '<option value="">-- Select Doctor --</option>';
    
    try {
        const patients = await apiFetch('/patients/');
        patients.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.patient_name;
            opt.textContent = `${p.patient_name} (ID: ${p.patient_id})`;
            patientSelect.appendChild(opt);
        });
        
        const doctors = await apiFetch('/doctors/');
        doctors.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.doctor_name;
            opt.textContent = `${d.doctor_name} (${d.specialization})`;
            doctorSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('Error fetching patient/doctor lists for dropdowns.');
    }
}

async function loadAppointmentsList() {
    const tbody = document.getElementById('appointments-table-body');
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Loading appointments...</td></tr>';
    
    try {
        const appointments = await apiFetch('/appointments/');
        tbody.innerHTML = '';
        
        if (appointments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No appointments booked yet.</td></tr>';
            return;
        }
        
        appointments.forEach(a => {
            let statusBadge = 'badge-info';
            if (a.appointment_status === 'Completed') statusBadge = 'badge-success';
            if (a.appointment_status === 'Cancelled') statusBadge = 'badge-danger';
            if (a.appointment_status === 'Scheduled') statusBadge = 'badge-warning';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${a.appointment_id}</strong></td>
                <td>${a.patient_name}</td>
                <td>${a.doctor_name}</td>
                <td>${formatDate(a.appointment_date)}</td>
                <td>${a.appointment_time}</td>
                <td><span class="badge ${statusBadge}">${a.appointment_status}</span></td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-secondary btn-sm" onclick="editAppointment(${a.appointment_id})">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteAppointment(${a.appointment_id})">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Failed to load appointments.</td></tr>';
    }
}

async function editAppointment(id) {
    try {
        const appointments = await apiFetch('/appointments/');
        const a = appointments.find(app => app.appointment_id === id);
        if (!a) return;
        
        const form = document.getElementById('appointment-form');
        form.appointment_id.value = a.appointment_id;
        form.appointment_id.disabled = true;
        
        // Match selection by values. If not found, add temporary selection option.
        setSelectedValue(form.patient_name, a.patient_name);
        setSelectedValue(form.doctor_name, a.doctor_name);
        
        form.appointment_date.value = a.appointment_date;
        form.appointment_time.value = a.appointment_time;
        form.appointment_status.value = a.appointment_status;
        
        editingAppointmentId = id;
        document.getElementById('appointment-form-title').innerText = 'Edit Appointment';
        document.getElementById('appointment-submit-btn').innerText = 'Update Appointment';
        document.getElementById('appointment-cancel-btn').style.display = 'inline-flex';
    } catch (err) {
        alert('Failed to retrieve appointment details.');
    }
}

async function deleteAppointment(id) {
    if (!confirm(`Are you sure you want to delete appointment ID ${id}?`)) return;
    try {
        await apiFetch(`/appointments/delete/${id}/`, 'DELETE');
        alert('Appointment record deleted.');
        await loadAppointmentsList();
        if (editingAppointmentId === id) resetAppointmentForm();
    } catch (err) {
        // Handled
    }
}

function resetAppointmentForm() {
    const form = document.getElementById('appointment-form');
    form.reset();
    form.appointment_id.disabled = false;
    editingAppointmentId = null;
    document.getElementById('appointment-form-title').innerText = 'Book Appointment';
    document.getElementById('appointment-submit-btn').innerText = 'Book Appointment';
    document.getElementById('appointment-cancel-btn').style.display = 'none';
}


// Helper to set select value, appending a temporary option if details aren't in dynamic dropdown list (e.g. sample data with arbitrary text)
function setSelectedValue(selectEl, value) {
    for (let i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === value) {
            selectEl.selectedIndex = i;
            return;
        }
    }
    // Append temp option
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = value;
    selectEl.appendChild(opt);
    selectEl.value = value;
}


// ==================== MEDICAL RECORDS PAGE ====================
let editingRecordId = null;

async function initRecordsPage() {
    const form = document.getElementById('record-form');
    const searchInput = document.getElementById('record-search');
    
    await populateRecordDropdowns();
    await loadRecordsList();
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            record_id: form.record_id.value ? parseInt(form.record_id.value) : null,
            patient_name: form.patient_name.value,
            doctor_name: form.doctor_name.value,
            diagnosis: form.diagnosis.value.trim(),
            prescription: form.prescription.value.trim(),
            treatment: form.treatment.value.trim(),
            visit_date: form.visit_date.value
        };
        
        try {
            if (editingRecordId) {
                await apiFetch(`/records/update/${editingRecordId}/`, 'PUT', payload);
                alert('Medical record updated successfully!');
            } else {
                await apiFetch('/records/add/', 'POST', payload);
                alert('Medical record added successfully!');
            }
            resetRecordForm();
            await loadRecordsList();
        } catch (err) {
            // Handled
        }
    });
    
    document.getElementById('record-cancel-btn').addEventListener('click', () => {
        resetRecordForm();
    });
    
    searchInput.addEventListener('input', (e) => {
        filterTable('records-table-body', e.target.value);
    });
}

async function populateRecordDropdowns() {
    const patientSelect = document.getElementById('patient_name');
    const doctorSelect = document.getElementById('doctor_name');
    
    patientSelect.innerHTML = '<option value="">-- Select Patient --</option>';
    doctorSelect.innerHTML = '<option value="">-- Select Doctor --</option>';
    
    try {
        const patients = await apiFetch('/patients/');
        patients.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.patient_name;
            opt.textContent = `${p.patient_name} (ID: ${p.patient_id})`;
            patientSelect.appendChild(opt);
        });
        
        const doctors = await apiFetch('/doctors/');
        doctors.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.doctor_name;
            opt.textContent = `${d.doctor_name} (${d.specialization})`;
            doctorSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('Error fetching patient/doctor lists for medical records page.');
    }
}

async function loadRecordsList() {
    const tbody = document.getElementById('records-table-body');
    tbody.innerHTML = '<tr><td colspan="8" class="text-center">Loading medical records...</td></tr>';
    
    try {
        const records = await apiFetch('/records/');
        tbody.innerHTML = '';
        
        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No medical records stored.</td></tr>';
            return;
        }
        
        records.forEach(r => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${r.record_id}</strong></td>
                <td>${r.patient_name}</td>
                <td>${r.doctor_name}</td>
                <td><span style="font-weight:600; color:var(--danger);">${r.diagnosis}</span></td>
                <td><code style="color:var(--primary); font-size:0.9rem;">${r.prescription}</code></td>
                <td>${r.treatment}</td>
                <td>${formatDate(r.visit_date)}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-secondary btn-sm" onclick="editRecord(${r.record_id})">
                            Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteRecord(${r.record_id})">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-danger">Failed to load medical records.</td></tr>';
    }
}

async function editRecord(id) {
    try {
        const records = await apiFetch('/records/');
        const r = records.find(rec => rec.record_id === id);
        if (!r) return;
        
        const form = document.getElementById('record-form');
        form.record_id.value = r.record_id;
        form.record_id.disabled = true;
        
        setSelectedValue(form.patient_name, r.patient_name);
        setSelectedValue(form.doctor_name, r.doctor_name);
        
        form.diagnosis.value = r.diagnosis || '';
        form.prescription.value = r.prescription || '';
        form.treatment.value = r.treatment || '';
        form.visit_date.value = r.visit_date;
        
        editingRecordId = id;
        document.getElementById('record-form-title').innerText = 'Edit Medical Record';
        document.getElementById('record-submit-btn').innerText = 'Update Record';
        document.getElementById('record-cancel-btn').style.display = 'inline-flex';
    } catch (err) {
        alert('Failed to retrieve record details.');
    }
}

async function deleteRecord(id) {
    if (!confirm(`Are you sure you want to delete medical record ID ${id}?`)) return;
    try {
        await apiFetch(`/records/delete/${id}/`, 'DELETE');
        alert('Medical record deleted.');
        await loadRecordsList();
        if (editingRecordId === id) resetRecordForm();
    } catch (err) {
        // Handled
    }
}

function resetRecordForm() {
    const form = document.getElementById('record-form');
    form.reset();
    form.record_id.disabled = false;
    editingRecordId = null;
    document.getElementById('record-form-title').innerText = 'Add Medical Record';
    document.getElementById('record-submit-btn').innerText = 'Save Record';
    document.getElementById('record-cancel-btn').style.display = 'none';
}


// ==================== BILLING PAGE ====================
let editingBillId = null;
let doctorsData = []; // Store doctors data to resolve consultation fees dynamically

async function initBillingPage() {
    const form = document.getElementById('bill-form');
    const searchInput = document.getElementById('bill-search');
    
    // Cache doctors to look up fee by matching their name
    try {
        doctorsData = await apiFetch('/doctors/');
    } catch (err) {
        console.error('Failed to pre-fetch doctors list for consultation fee resolution.');
    }
    
    await populateBillingDropdowns();
    await loadBillsList();
    
    // Auto Calculate Total in HTML UI on charge inputs
    const costInputs = [form.consultation_fee, form.medicine_charge, form.laboratory_charge];
    costInputs.forEach(input => {
        input.addEventListener('input', calculateFormTotal);
    });
    
    // Dropdown Change Action: resolve fee automatically based on patient's doctor
    form.patient_name.addEventListener('change', async (e) => {
        const patientName = e.target.value;
        if (!patientName) return;
        
        // Find if patient has an appointment or designated doctor
        try {
            const appointments = await apiFetch('/appointments/');
            const patApp = appointments.find(a => a.patient_name === patientName && a.appointment_status !== 'Cancelled');
            if (patApp) {
                // Find doctor to get consultation fee
                const doc = doctorsData.find(d => d.doctor_name === patApp.doctor_name);
                if (doc) {
                    form.consultation_fee.value = doc.consultation_fee;
                    calculateFormTotal();
                    return;
                }
            }
        } catch (err) {
            console.error('Unable to auto-resolve patient fee.', err);
        }
        form.consultation_fee.value = 0;
        calculateFormTotal();
    });
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            bill_id: form.bill_id.value ? parseInt(form.bill_id.value) : null,
            patient_name: form.patient_name.value,
            consultation_fee: parseFloat(form.consultation_fee.value || 0),
            medicine_charge: parseFloat(form.medicine_charge.value || 0),
            laboratory_charge: parseFloat(form.laboratory_charge.value || 0),
            payment_method: form.payment_method.value,
            payment_status: form.payment_status.value
        };
        
        try {
            if (editingBillId) {
                await apiFetch(`/bills/update/${editingBillId}/`, 'PUT', payload);
                alert('Bill details updated successfully!');
            } else {
                await apiFetch('/bills/add/', 'POST', payload);
                alert('Bill generated successfully!');
            }
            resetBillForm();
            await loadBillsList();
        } catch (err) {
            // Handled
        }
    });
    
    document.getElementById('bill-cancel-btn').addEventListener('click', () => {
        resetBillForm();
    });
    
    searchInput.addEventListener('input', (e) => {
        filterTable('bills-table-body', e.target.value);
    });
    
    // Modal controls
    document.querySelector('.close-btn').addEventListener('click', () => {
        document.getElementById('invoice-modal').classList.remove('active');
    });
}

function calculateFormTotal() {
    const form = document.getElementById('bill-form');
    const fee = parseFloat(form.consultation_fee.value || 0);
    const med = parseFloat(form.medicine_charge.value || 0);
    const lab = parseFloat(form.laboratory_charge.value || 0);
    const total = fee + med + lab;
    document.getElementById('total-calculated').innerText = `₹${total.toFixed(2)}`;
}

async function populateBillingDropdowns() {
    const patientSelect = document.getElementById('patient_name');
    patientSelect.innerHTML = '<option value="">-- Select Patient --</option>';
    
    try {
        const patients = await apiFetch('/patients/');
        patients.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.patient_name;
            opt.textContent = `${p.patient_name} (ID: ${p.patient_id})`;
            patientSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('Error fetching patients for billing page.');
    }
}

async function loadBillsList() {
    const tbody = document.getElementById('bills-table-body');
    tbody.innerHTML = '<tr><td colspan="9" class="text-center">Loading bills...</td></tr>';
    
    try {
        const bills = await apiFetch('/bills/');
        tbody.innerHTML = '';
        
        if (bills.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center">No bills generated yet.</td></tr>';
            return;
        }
        
        bills.forEach(b => {
            const badgeClass = b.payment_status === 'Paid' ? 'badge-success' : 'badge-warning';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${b.bill_id}</strong></td>
                <td>${b.patient_name}</td>
                <td>₹${b.consultation_fee.toFixed(2)}</td>
                <td>₹${b.medicine_charge.toFixed(2)}</td>
                <td>₹${b.laboratory_charge.toFixed(2)}</td>
                <td><strong style="color:var(--primary);">₹${b.total_amount.toFixed(2)}</strong></td>
                <td><span class="badge badge-info">${b.payment_method}</span></td>
                <td><span class="badge ${badgeClass}">${b.payment_status}</span></td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-secondary btn-sm" onclick="editBill(${b.bill_id})">
                            Edit
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="printBill(${b.bill_id})">
                            Print
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteBill(${b.bill_id})">
                            Delete
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center text-danger">Failed to load billing summary.</td></tr>';
    }
}

async function editBill(id) {
    try {
        const bills = await apiFetch('/bills/');
        const b = bills.find(bill => bill.bill_id === id);
        if (!b) return;
        
        const form = document.getElementById('bill-form');
        form.bill_id.value = b.bill_id;
        form.bill_id.disabled = true;
        
        setSelectedValue(form.patient_name, b.patient_name);
        
        form.consultation_fee.value = b.consultation_fee;
        form.medicine_charge.value = b.medicine_charge;
        form.laboratory_charge.value = b.laboratory_charge;
        form.payment_method.value = b.payment_method;
        form.payment_status.value = b.payment_status;
        
        calculateFormTotal();
        
        editingBillId = id;
        document.getElementById('bill-form-title').innerText = 'Edit Bill Details';
        document.getElementById('bill-submit-btn').innerText = 'Update Bill';
        document.getElementById('bill-cancel-btn').style.display = 'inline-flex';
    } catch (err) {
        alert('Failed to retrieve bill details.');
    }
}

async function deleteBill(id) {
    if (!confirm(`Are you sure you want to delete bill ID ${id}?`)) return;
    try {
        await apiFetch(`/bills/delete/${id}/`, 'DELETE');
        alert('Bill record deleted.');
        await loadBillsList();
        if (editingBillId === id) resetBillForm();
    } catch (err) {
        // Handled
    }
}

async function printBill(id) {
    try {
        const bills = await apiFetch('/bills/');
        const b = bills.find(bill => bill.bill_id === id);
        if (!b) return;
        
        // Fetch patient details to print patient phone/address
        let pPhone = '-', pEmail = '-', pAddress = '-';
        try {
            const patients = await apiFetch('/patients/');
            const p = patients.find(pat => pat.patient_name === b.patient_name);
            if (p) {
                pPhone = p.phone || '-';
                pEmail = p.email || '-';
                pAddress = p.address || '-';
            }
        } catch (e) {
            console.error('Patient lookup failed for printing invoice.', e);
        }
        
        const invoiceContent = `
            <div class="invoice-container">
                <div class="invoice-header">
                    <div class="invoice-brand">
                        <h2>HEALIFY MULTISPECIALTY HOSPITAL</h2>
                        <p>123 Medical Park Lane, Jubilee Hills, Hyderabad</p>
                        <p>Phone: +91 40 1234 5678 | Email: contact@healify.com</p>
                    </div>
                    <div class="invoice-meta">
                        <h3>INVOICE</h3>
                        <p><strong>Invoice ID:</strong> #INV-${b.bill_id}</p>
                        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
                
                <div class="invoice-details-grid">
                    <div>
                        <h4>Billed To:</h4>
                        <p><strong>${b.patient_name}</strong></p>
                        <p>Phone: ${pPhone}</p>
                        <p>Email: ${pEmail}</p>
                        <p>Address: ${pAddress}</p>
                    </div>
                    <div style="text-align: right;">
                        <h4>Payment Details:</h4>
                        <p><strong>Method:</strong> ${b.payment_method}</p>
                        <p><strong>Status:</strong> <span style="color: ${b.payment_status === 'Paid' ? 'green' : 'orange'}; font-weight:700;">${b.payment_status}</span></p>
                    </div>
                </div>
                
                <table class="invoice-table">
                    <thead>
                        <tr>
                            <th>Charge Head</th>
                            <th style="text-align: right;">Amount (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Consultation Fees</td>
                            <td style="text-align: right;">₹${b.consultation_fee.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td>Medicine Charges</td>
                            <td style="text-align: right;">₹${b.medicine_charge.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td>Laboratory Diagnostic Charges</td>
                            <td style="text-align: right;">₹${b.laboratory_charge.toFixed(2)}</td>
                        </tr>
                        <tr class="invoice-total-row">
                            <td>TOTAL AMOUNT DUE</td>
                            <td style="text-align: right;">₹${b.total_amount.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
                
                <div class="invoice-footer">
                    <p>Thank you for choosing Healify Hospital. Wish you a speedy recovery!</p>
                    <p style="font-size:0.7rem; color:#94a3b8; margin-top:0.5rem;">This is a computer-generated invoice and requires no signature.</p>
                </div>
            </div>
            <div class="text-center mt-4 print-hide" style="margin-bottom: 2rem;">
                <button class="btn btn-primary" onclick="window.print()">Print Invoice</button>
            </div>
        `;
        
        document.getElementById('invoice-print-area').innerHTML = invoiceContent;
        
        // Show modal
        document.getElementById('invoice-modal').classList.add('active');
    } catch (err) {
        alert('Failed to construct bill for printing.');
    }
}

function resetBillForm() {
    const form = document.getElementById('bill-form');
    form.reset();
    form.bill_id.disabled = false;
    editingBillId = null;
    document.getElementById('bill-form-title').innerText = 'Generate Bill';
    document.getElementById('bill-submit-btn').innerText = 'Generate Bill';
    document.getElementById('bill-cancel-btn').style.display = 'none';
    document.getElementById('total-calculated').innerText = '₹0.00';
}


// ==================== DASHBOARD PAGE ====================
async function initDashboardPage() {
    try {
        // Fetch lists for computations
        const patients = await apiFetch('/patients/');
        const doctors = await apiFetch('/doctors/');
        const appointments = await apiFetch('/appointments/');
        const records = await apiFetch('/records/');
        const bills = await apiFetch('/bills/');
        
        // KPI calculations
        document.getElementById('total-patients').innerText = patients.length;
        document.getElementById('total-doctors').innerText = doctors.length;
        document.getElementById('total-records').innerText = records.length;
        
        // Today's appointments count
        const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const todayApps = appointments.filter(a => a.appointment_date === todayStr);
        document.getElementById('today-appointments').innerText = todayApps.length;
        
        // Billing Summary
        let totalRevenue = 0;
        let pendingPayments = 0;
        bills.forEach(b => {
            if (b.payment_status === 'Paid') {
                totalRevenue += b.total_amount;
            } else {
                pendingPayments += b.total_amount;
            }
        });
        document.getElementById('total-revenue').innerText = `₹${totalRevenue.toLocaleString('en-IN', {maximumFractionDigits:2})}`;
        document.getElementById('pending-payments').innerText = `Pending: ₹${pendingPayments.toLocaleString('en-IN', {maximumFractionDigits:2})}`;
        
        // RENDER CHARTS
        renderCharts(appointments, bills);
        
    } catch (err) {
        console.error('Failed to construct dashboard statistics.', err);
    }
}

function renderCharts(appointments, bills) {
    // Chart 1: Appointments Status Distribution
    const statusCounts = { Scheduled: 0, Completed: 0, Cancelled: 0 };
    appointments.forEach(a => {
        if (statusCounts[a.appointment_status] !== undefined) {
            statusCounts[a.appointment_status]++;
        }
    });
    
    const ctxStatus = document.getElementById('statusChart').getContext('2d');
    new Chart(ctxStatus, {
        type: 'doughnut',
        data: {
            labels: ['Scheduled', 'Completed', 'Cancelled'],
            datasets: [{
                data: [statusCounts.Scheduled, statusCounts.Completed, statusCounts.Cancelled],
                backgroundColor: [
                    '#f59e0b', // amber
                    '#10b981', // emerald
                    '#f43f5e'  // rose
                ],
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#475569', font: { family: 'Outfit' } }
                }
            }
        }
    });
    
    // Chart 2: Revenue Split by Method
    const revenueByMethod = { Cash: 0, UPI: 0, 'Credit Card': 0, 'Debit Card': 0, Insurance: 0 };
    bills.forEach(b => {
        if (b.payment_status === 'Paid' && revenueByMethod[b.payment_method] !== undefined) {
            revenueByMethod[b.payment_method] += b.total_amount;
        }
    });
    
    const ctxRev = document.getElementById('revenueChart').getContext('2d');
    new Chart(ctxRev, {
        type: 'bar',
        data: {
            labels: Object.keys(revenueByMethod),
            datasets: [{
                label: 'Revenue (₹)',
                data: Object.values(revenueByMethod),
                backgroundColor: 'rgba(124, 58, 237, 0.6)', /* Purple */
                borderColor: '#7c3aed',
                borderWidth: 1.5,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                    ticks: { color: '#475569', font: { family: 'Outfit' } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#475569', font: { family: 'Outfit' } }
                }
            }
        }
    });
}

// ==================== SEARCH TABLE FILTER UTILITY ====================
function filterTable(tbodyId, query) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    
    const rows = tbody.getElementsByTagName('tr');
    const q = query.toLowerCase().trim();
    
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.cells.length <= 1 && row.cells[0].getAttribute('colspan')) continue; // Skip loader/empty rows
        
        let found = false;
        for (let j = 0; j < row.cells.length; j++) {
            const cellText = row.cells[j].innerText.toLowerCase();
            if (cellText.includes(q)) {
                found = true;
                break;
            }
        }
        row.style.display = found ? '' : 'none';
    }
}
