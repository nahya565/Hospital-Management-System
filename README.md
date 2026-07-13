# Hospital Management System (HMS)

An efficient digital hospital management application to manage patients, doctors, appointments, medical records, and billing with ease. Built with Django REST APIs on the backend and a high-fidelity glassmorphic web frontend.

## 🚀 Features & Modules

- **Patient Registration**: Complete patient profile database with demographics and contact records.
- **Doctor Directories**: Manage specialty departments, clinical experiences, and consultation rates.
- **Booking Manager**: Avoid double-booking conflicts, scheduling patient visits with automatic fee resolution.
- **Clinical Records**: Archive visit diagnoses, prescriptions, and recommended treatments.
- **Billing Desk**: Auto-calculate pricing from consultation, medicine, and lab charges. Integrated invoice visual modal and print receipt features.
- **Admin Dashboard**: Real-time business intelligence metrics and visual metrics using Chart.js.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3 (Vanilla Glassmorphic Theme), JavaScript (ES6), Fetch API, Chart.js
- **Backend**: Django (Function-Based Views), REST APIs
- **Database**: SQLite

---

## 📂 Project Structure

```text
HospitalManagementSystem/
│
├── Backend/
│   ├── db.py            # SQLite connection and CRUD helper query statements
│   ├── views.py         # 20 Function-Based REST API views
│   ├── urls.py          # Django URL patterns mappings
│   ├── settings.py      # App configurations & CORS enablement
│   ├── populate_db.py   # Script to pre-populate sample testing database records
│   ├── test_apis.py     # Python API automated test suite
│   ├── wsgi.py
│   └── asgi.py
│
├── Frontend/
│   ├── index.html       # Landing page (About & Contact)
│   ├── patients.html    # Patient registration forms & tables
│   ├── doctors.html     # Doctor directories & cards
│   ├── appointments.html# Appointments booking calendar
│   ├── records.html     # Triage records & prescriptions
│   ├── billing.html     # Receipts generator & printing system
│   ├── dashboard.html   # KPI numbers and analytics graphs
│   ├── style.css        # Clinical theme styles
│   └── script.js        # Ajax requests wrapper and DOM actions handler
│
├── manage.py            # Django command utility
└── db.sqlite3           # SQLite Database file
```

---

## ⚙️ Running the Project Locally

### 1. Prerequisite Packages
Install Python 3.x, Django, and the CORS headers support:
```bash
pip install django django-cors-headers
```

### 2. Pre-populate Sample Testing Data
Run the DB script to populate tables with patient Rahul Sharma (ID 101), doctor Dr. Priya Reddy (ID 201), appointment (ID 301), record (ID 401), and bill (ID 501):
```bash
python Backend/populate_db.py
```

### 3. Start Django REST Backend Server
```bash
python manage.py runserver 127.0.0.1:8000
```
The REST API server will run at `http://127.0.0.1:8000/`.

### 4. Serve the Frontend Web Pages
You can open any HTML page directly in your browser, or start a local HTTP server in the `Frontend/` folder:
```bash
cd Frontend
python -m http.server 8080
```
Open `http://127.0.0.1:8080/index.html` in your browser to interact with the full hospital interface.

---

## 📡 REST API Specifications (20 CRUD Endpoints)

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Patients** | `POST` | `/patients/add/` | Register a new patient profile |
| | `GET` | `/patients/` | Retrieve registered patient list |
| | `PUT` | `/patients/update/<id>/` | Update specific patient info |
| | `DELETE`| `/patients/delete/<id>/`| Remove patient record |
| **Doctors** | `POST` | `/doctors/add/` | Create a new doctor profile |
| | `GET` | `/doctors/` | List all doctors and fees |
| | `PUT` | `/doctors/update/<id>/` | Update doctor info |
| | `DELETE`| `/doctors/delete/<id>/`| Remove doctor record |
| **Appointments** | `POST` | `/appointments/add/` | Book a doctor visit slot |
| | `GET` | `/appointments/` | Retrieve booking records list |
| | `PUT` | `/appointments/update/<id>/` | Reschedule or complete appointment |
| | `DELETE`| `/appointments/delete/<id>/`| Cancel booking record |
| **Medical Records** | `POST` | `/records/add/` | Add diagnostic record |
| | `GET` | `/records/` | Get historical records list |
| | `PUT` | `/records/update/<id>/` | Edit visit diagnoses / drugs |
| | `DELETE`| `/records/delete/<id>/`| Remove clinical visit file |
| **Billing** | `POST` | `/bills/add/` | Generate a new bill invoice |
| | `GET` | `/bills/` | List invoices and status |
| | `PUT` | `/bills/update/<id>/` | Settle payment status |
| | `DELETE`| `/bills/delete/<id>/`| Remove invoice record |

---

## 🧪 Automated Testing
To run the automated integration tests which test CRUD operations across all 20 API views:
```bash
python Backend/test_apis.py
```
If successful, the console will print `API Integration Tests Passed Successfully! All 20 endpoints verified.`
