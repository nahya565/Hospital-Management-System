import sqlite3
import os
from django.conf import settings

def get_db_connection():
    db_path = os.path.join(settings.BASE_DIR, 'db.sqlite3')
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_database():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Patients Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patients (
        patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        phone TEXT,
        email TEXT,
        blood_group TEXT,
        address TEXT
    )
    """)
    
    # 2. Doctors Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS doctors (
        doctor_id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_name TEXT NOT NULL,
        specialization TEXT,
        department TEXT,
        experience INTEGER,
        phone TEXT,
        consultation_fee REAL
    )
    """)
    
    # 3. Appointments Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS appointments (
        appointment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_name TEXT NOT NULL,
        doctor_name TEXT NOT NULL,
        appointment_date TEXT NOT NULL,
        appointment_time TEXT NOT NULL,
        appointment_status TEXT NOT NULL CHECK(appointment_status IN ('Scheduled', 'Completed', 'Cancelled'))
    )
    """)
    
    # 4. Medical Records Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS records (
        record_id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_name TEXT NOT NULL,
        doctor_name TEXT NOT NULL,
        diagnosis TEXT,
        prescription TEXT,
        treatment TEXT,
        visit_date TEXT NOT NULL
    )
    """)
    
    # 5. Billing Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS bills (
        bill_id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_name TEXT NOT NULL,
        consultation_fee REAL NOT NULL,
        medicine_charge REAL NOT NULL,
        laboratory_charge REAL NOT NULL,
        total_amount REAL NOT NULL,
        payment_method TEXT NOT NULL CHECK(payment_method IN ('Cash', 'UPI', 'Credit Card', 'Debit Card', 'Insurance')),
        payment_status TEXT NOT NULL CHECK(payment_status IN ('Paid', 'Pending'))
    )
    """)
    
    conn.commit()
    conn.close()

# Execute initialization on load
initialize_database()

# ==================== PATIENTS CRUD ====================

def get_patients():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM patients")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_patient_by_id(patient_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM patients WHERE patient_id = ?", (patient_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def add_patient(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    patient_id = data.get('patient_id')
    name = data.get('patient_name')
    age = data.get('age')
    gender = data.get('gender')
    phone = data.get('phone')
    email = data.get('email')
    blood_group = data.get('blood_group')
    address = data.get('address')
    
    if patient_id is not None:
        cursor.execute(
            "INSERT INTO patients (patient_id, patient_name, age, gender, phone, email, blood_group, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (patient_id, name, age, gender, phone, email, blood_group, address)
        )
        inserted_id = patient_id
    else:
        cursor.execute(
            "INSERT INTO patients (patient_name, age, gender, phone, email, blood_group, address) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (name, age, gender, phone, email, blood_group, address)
        )
        inserted_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return inserted_id

def update_patient(patient_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """UPDATE patients 
           SET patient_name = ?, age = ?, gender = ?, phone = ?, email = ?, blood_group = ?, address = ?
           WHERE patient_id = ?""",
        (data.get('patient_name'), data.get('age'), data.get('gender'), data.get('phone'), data.get('email'), data.get('blood_group'), data.get('address'), patient_id)
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

def delete_patient(patient_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM patients WHERE patient_id = ?", (patient_id,))
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

# ==================== DOCTORS CRUD ====================

def get_doctors():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM doctors")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_doctor_by_id(doctor_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM doctors WHERE doctor_id = ?", (doctor_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def add_doctor(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    doctor_id = data.get('doctor_id')
    name = data.get('doctor_name')
    specialization = data.get('specialization')
    department = data.get('department')
    experience = data.get('experience')
    phone = data.get('phone')
    fee = data.get('consultation_fee')
    
    if doctor_id is not None:
        cursor.execute(
            "INSERT INTO doctors (doctor_id, doctor_name, specialization, department, experience, phone, consultation_fee) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (doctor_id, name, specialization, department, experience, phone, fee)
        )
        inserted_id = doctor_id
    else:
        cursor.execute(
            "INSERT INTO doctors (doctor_name, specialization, department, experience, phone, consultation_fee) VALUES (?, ?, ?, ?, ?, ?)",
            (name, specialization, department, experience, phone, fee)
        )
        inserted_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return inserted_id

def update_doctor(doctor_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """UPDATE doctors 
           SET doctor_name = ?, specialization = ?, department = ?, experience = ?, phone = ?, consultation_fee = ?
           WHERE doctor_id = ?""",
        (data.get('doctor_name'), data.get('specialization'), data.get('department'), data.get('experience'), data.get('phone'), data.get('consultation_fee'), doctor_id)
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

def delete_doctor(doctor_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM doctors WHERE doctor_id = ?", (doctor_id,))
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

# ==================== APPOINTMENTS CRUD ====================

def get_appointments():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM appointments")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_appointment_by_id(appointment_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM appointments WHERE appointment_id = ?", (appointment_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def add_appointment(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    appointment_id = data.get('appointment_id')
    patient_name = data.get('patient_name')
    doctor_name = data.get('doctor_name')
    date = data.get('appointment_date')
    time = data.get('appointment_time')
    status = data.get('appointment_status', 'Scheduled')
    
    if appointment_id is not None:
        cursor.execute(
            "INSERT INTO appointments (appointment_id, patient_name, doctor_name, appointment_date, appointment_time, appointment_status) VALUES (?, ?, ?, ?, ?, ?)",
            (appointment_id, patient_name, doctor_name, date, time, status)
        )
        inserted_id = appointment_id
    else:
        cursor.execute(
            "INSERT INTO appointments (patient_name, doctor_name, appointment_date, appointment_time, appointment_status) VALUES (?, ?, ?, ?, ?)",
            (patient_name, doctor_name, date, time, status)
        )
        inserted_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return inserted_id

def update_appointment(appointment_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """UPDATE appointments 
           SET patient_name = ?, doctor_name = ?, appointment_date = ?, appointment_time = ?, appointment_status = ?
           WHERE appointment_id = ?""",
        (data.get('patient_name'), data.get('doctor_name'), data.get('appointment_date'), data.get('appointment_time'), data.get('appointment_status'), appointment_id)
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

def delete_appointment(appointment_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM appointments WHERE appointment_id = ?", (appointment_id,))
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

# ==================== MEDICAL RECORDS CRUD ====================

def get_records():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM records")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_record_by_id(record_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM records WHERE record_id = ?", (record_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def add_record(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    record_id = data.get('record_id')
    patient_name = data.get('patient_name')
    doctor_name = data.get('doctor_name')
    diagnosis = data.get('diagnosis')
    prescription = data.get('prescription')
    treatment = data.get('treatment')
    visit_date = data.get('visit_date')
    
    if record_id is not None:
        cursor.execute(
            "INSERT INTO records (record_id, patient_name, doctor_name, diagnosis, prescription, treatment, visit_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (record_id, patient_name, doctor_name, diagnosis, prescription, treatment, visit_date)
        )
        inserted_id = record_id
    else:
        cursor.execute(
            "INSERT INTO records (patient_name, doctor_name, diagnosis, prescription, treatment, visit_date) VALUES (?, ?, ?, ?, ?, ?)",
            (patient_name, doctor_name, diagnosis, prescription, treatment, visit_date)
        )
        inserted_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return inserted_id

def update_record(record_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """UPDATE records 
           SET patient_name = ?, doctor_name = ?, diagnosis = ?, prescription = ?, treatment = ?, visit_date = ?
           WHERE record_id = ?""",
        (data.get('patient_name'), data.get('doctor_name'), data.get('diagnosis'), data.get('prescription'), data.get('treatment'), data.get('visit_date'), record_id)
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

def delete_record(record_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM records WHERE record_id = ?", (record_id,))
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

# ==================== BILLING CRUD ====================

def get_bills():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bills")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_bill_by_id(bill_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bills WHERE bill_id = ?", (bill_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def add_bill(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    bill_id = data.get('bill_id')
    patient_name = data.get('patient_name')
    fee = float(data.get('consultation_fee', 0))
    medicine = float(data.get('medicine_charge', 0))
    lab = float(data.get('laboratory_charge', 0))
    total = fee + medicine + lab
    method = data.get('payment_method')
    status = data.get('payment_status')
    
    if bill_id is not None:
        cursor.execute(
            """INSERT INTO bills 
               (bill_id, patient_name, consultation_fee, medicine_charge, laboratory_charge, total_amount, payment_method, payment_status) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (bill_id, patient_name, fee, medicine, lab, total, method, status)
        )
        inserted_id = bill_id
    else:
        cursor.execute(
            """INSERT INTO bills 
               (patient_name, consultation_fee, medicine_charge, laboratory_charge, total_amount, payment_method, payment_status) 
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (patient_name, fee, medicine, lab, total, method, status)
        )
        inserted_id = cursor.lastrowid
        
    conn.commit()
    conn.close()
    return inserted_id

def update_bill(bill_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    fee = float(data.get('consultation_fee', 0))
    medicine = float(data.get('medicine_charge', 0))
    lab = float(data.get('laboratory_charge', 0))
    total = fee + medicine + lab
    
    cursor.execute(
        """UPDATE bills 
           SET patient_name = ?, consultation_fee = ?, medicine_charge = ?, laboratory_charge = ?, total_amount = ?, payment_method = ?, payment_status = ?
           WHERE bill_id = ?""",
        (data.get('patient_name'), fee, medicine, lab, total, data.get('payment_method'), data.get('payment_status'), bill_id)
    )
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success

def delete_bill(bill_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM bills WHERE bill_id = ?", (bill_id,))
    conn.commit()
    success = cursor.rowcount > 0
    conn.close()
    return success
