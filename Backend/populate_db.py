import sqlite3
import os
import sys

# Ensure django settings are loaded to resolve base path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Backend.settings')

import django
django.setup()

from Backend import db

def populate():
    print("Populating database with Sample Testing Data...")
    
    # 1. Add Patient
    p_data = {
        "patient_id": 101,
        "patient_name": "Rahul Sharma",
        "age": 28,
        "gender": "Male",
        "phone": "9876543210",
        "email": "rahul@gmail.com",
        "blood_group": "O+",
        "address": "Hyderabad"
    }
    if not db.get_patient_by_id(101):
        db.add_patient(p_data)
        print("  Added Patient 101 (Rahul Sharma)")
    else:
        print("  Patient 101 already exists")

    # 2. Add Doctor
    d_data = {
        "doctor_id": 201,
        "doctor_name": "Dr. Priya Reddy",
        "specialization": "Cardiologist",
        "department": "Cardiology",
        "experience": 10,
        "phone": "9988776655",
        "consultation_fee": 800
    }
    if not db.get_doctor_by_id(201):
        db.add_doctor(d_data)
        print("  Added Doctor 201 (Dr. Priya Reddy)")
    else:
        print("  Doctor 201 already exists")

    # 3. Add Appointment
    a_data = {
        "appointment_id": 301,
        "patient_name": "Rahul Sharma",
        "doctor_name": "Dr. Priya Reddy",
        "appointment_date": "2026-07-20",
        "appointment_time": "10:30",
        "appointment_status": "Scheduled"
    }
    if not db.get_appointment_by_id(301):
        db.add_appointment(a_data)
        print("  Added Appointment 301")
    else:
        print("  Appointment 301 already exists")

    # 4. Add Medical Record
    r_data = {
        "record_id": 401,
        "patient_name": "Rahul Sharma",
        "doctor_name": "Dr. Priya Reddy",
        "diagnosis": "High Blood Pressure",
        "prescription": "Tablet A - Once Daily",
        "treatment": "Regular Monitoring",
        "visit_date": "2026-07-20"
    }
    if not db.get_record_by_id(401):
        db.add_record(r_data)
        print("  Added Medical Record 401")
    else:
        print("  Medical Record 401 already exists")

    # 5. Add Bill
    b_data = {
        "bill_id": 501,
        "patient_name": "Rahul Sharma",
        "consultation_fee": 800,
        "medicine_charge": 1200,
        "laboratory_charge": 500,
        "payment_method": "UPI",
        "payment_status": "Paid"
    }
    if not db.get_bill_by_id(501):
        db.add_bill(b_data)
        print("  Added Bill 501")
    else:
        print("  Bill 501 already exists")

    print("\nDatabase populated successfully!")

if __name__ == '__main__':
    populate()
