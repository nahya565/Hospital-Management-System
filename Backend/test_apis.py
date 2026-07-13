import urllib.request
import json
import time

BASE_URL = 'http://127.0.0.1:8000'

def make_request(path, method='GET', data=None):
    url = f"{BASE_URL}{path}"
    headers = {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0'
    }
    req_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = response.read().decode('utf-8')
            return response.status, json.loads(res_data) if res_data else {}
    except urllib.error.HTTPError as e:
        res_data = e.read().decode('utf-8')
        try:
            err_json = json.loads(res_data)
        except Exception:
            err_json = {'error_raw': res_data}
        return e.code, err_json
    except Exception as e:
        return 0, {'error': str(e)}

def run_tests():
    print("Starting API Integration Tests...\n")
    
    # -------------------- PATIENTS TESTS --------------------
    print("Testing Patients APIs...")
    patient_data = {
        "patient_id": 101,
        "patient_name": "Rahul Sharma",
        "age": 28,
        "gender": "Male",
        "phone": "9876543210",
        "email": "rahul@gmail.com",
        "blood_group": "O+",
        "address": "Hyderabad"
    }
    
    # 1. POST /patients/add/
    status, res = make_request('/patients/add/', 'POST', patient_data)
    print(f"  POST /patients/add/: Status {status}, Response: {res}")
    assert status == 201, f"Failed: {status}"
    
    # 2. GET /patients/
    status, res = make_request('/patients/', 'GET')
    print(f"  GET /patients/: Status {status}, Count: {len(res)}")
    assert status == 200, f"Failed: {status}"
    assert any(p['patient_id'] == 101 for p in res), "Patient 101 not in list"
    
    # 3. PUT /patients/update/101/
    patient_data['age'] = 29
    status, res = make_request('/patients/update/101/', 'PUT', patient_data)
    print(f"  PUT /patients/update/101/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    # Check modification
    status, res = make_request('/patients/', 'GET')
    updated_p = next(p for p in res if p['patient_id'] == 101)
    assert updated_p['age'] == 29, f"Update verification failed: {updated_p}"
    
    # -------------------- DOCTORS TESTS --------------------
    print("\nTesting Doctors APIs...")
    doctor_data = {
        "doctor_id": 201,
        "doctor_name": "Dr. Priya Reddy",
        "specialization": "Cardiologist",
        "department": "Cardiology",
        "experience": 10,
        "phone": "9988776655",
        "consultation_fee": 800
    }
    
    # 1. POST /doctors/add/
    status, res = make_request('/doctors/add/', 'POST', doctor_data)
    print(f"  POST /doctors/add/: Status {status}, Response: {res}")
    assert status == 201, f"Failed: {status}"
    
    # 2. GET /doctors/
    status, res = make_request('/doctors/', 'GET')
    print(f"  GET /doctors/: Status {status}, Count: {len(res)}")
    assert status == 200, f"Failed: {status}"
    assert any(d['doctor_id'] == 201 for d in res), "Doctor 201 not in list"
    
    # 3. PUT /doctors/update/201/
    doctor_data['experience'] = 11
    status, res = make_request('/doctors/update/201/', 'PUT', doctor_data)
    print(f"  PUT /doctors/update/201/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    # -------------------- APPOINTMENTS TESTS --------------------
    print("\nTesting Appointments APIs...")
    appointment_data = {
        "appointment_id": 301,
        "patient_name": "Rahul Sharma",
        "doctor_name": "Dr. Priya Reddy",
        "appointment_date": "2026-07-20",
        "appointment_time": "10:30",
        "appointment_status": "Scheduled"
    }
    
    # 1. POST /appointments/add/
    status, res = make_request('/appointments/add/', 'POST', appointment_data)
    print(f"  POST /appointments/add/: Status {status}, Response: {res}")
    assert status == 201, f"Failed: {status}"
    
    # 2. GET /appointments/
    status, res = make_request('/appointments/', 'GET')
    print(f"  GET /appointments/: Status {status}, Count: {len(res)}")
    assert status == 200, f"Failed: {status}"
    assert any(a['appointment_id'] == 301 for a in res), "Appointment 301 not in list"
    
    # 3. PUT /appointments/update/301/
    appointment_data['appointment_status'] = 'Completed'
    status, res = make_request('/appointments/update/301/', 'PUT', appointment_data)
    print(f"  PUT /appointments/update/301/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    # -------------------- MEDICAL RECORDS TESTS --------------------
    print("\nTesting Medical Records APIs...")
    record_data = {
        "record_id": 401,
        "patient_name": "Rahul Sharma",
        "doctor_name": "Dr. Priya Reddy",
        "diagnosis": "High Blood Pressure",
        "prescription": "Tablet A - Once Daily",
        "treatment": "Regular Monitoring",
        "visit_date": "2026-07-20"
    }
    
    # 1. POST /records/add/
    status, res = make_request('/records/add/', 'POST', record_data)
    print(f"  POST /records/add/: Status {status}, Response: {res}")
    assert status == 201, f"Failed: {status}"
    
    # 2. GET /records/
    status, res = make_request('/records/', 'GET')
    print(f"  GET /records/: Status {status}, Count: {len(res)}")
    assert status == 200, f"Failed: {status}"
    assert any(r['record_id'] == 401 for r in res), "Record 401 not in list"
    
    # 3. PUT /records/update/401/
    record_data['diagnosis'] = "Hypertension"
    status, res = make_request('/records/update/401/', 'PUT', record_data)
    print(f"  PUT /records/update/401/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    # -------------------- BILLING TESTS --------------------
    print("\nTesting Billing APIs...")
    bill_data = {
        "bill_id": 501,
        "patient_name": "Rahul Sharma",
        "consultation_fee": 800,
        "medicine_charge": 1200,
        "laboratory_charge": 500,
        "payment_method": "UPI",
        "payment_status": "Paid"
    }
    
    # 1. POST /bills/add/
    status, res = make_request('/bills/add/', 'POST', bill_data)
    print(f"  POST /bills/add/: Status {status}, Response: {res}")
    assert status == 201, f"Failed: {status}"
    
    # 2. GET /bills/
    status, res = make_request('/bills/', 'GET')
    print(f"  GET /bills/: Status {status}, Count: {len(res)}")
    assert status == 200, f"Failed: {status}"
    assert any(b['bill_id'] == 501 for b in res), "Bill 501 not in list"
    assert next(b for b in res if b['bill_id'] == 501)['total_amount'] == 2500.0, "Total calculation failed"
    
    # 3. PUT /bills/update/501/
    bill_data['payment_status'] = 'Paid'
    bill_data['medicine_charge'] = 1500
    status, res = make_request('/bills/update/501/', 'PUT', bill_data)
    print(f"  PUT /bills/update/501/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    # Check total updating in PUT
    status, res = make_request('/bills/', 'GET')
    updated_b = next(b for b in res if b['bill_id'] == 501)
    assert updated_b['total_amount'] == 2800.0, f"Total update calculation failed: {updated_b}"
    
    # -------------------- CLEANUP / DELETE TESTS --------------------
    print("\nTesting DELETE APIs...")
    
    status, res = make_request('/patients/delete/101/', 'DELETE')
    print(f"  DELETE /patients/delete/101/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    status, res = make_request('/doctors/delete/201/', 'DELETE')
    print(f"  DELETE /doctors/delete/201/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    status, res = make_request('/appointments/delete/301/', 'DELETE')
    print(f"  DELETE /appointments/delete/301/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    status, res = make_request('/records/delete/401/', 'DELETE')
    print(f"  DELETE /records/delete/401/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    status, res = make_request('/bills/delete/501/', 'DELETE')
    print(f"  DELETE /bills/delete/501/: Status {status}, Response: {res}")
    assert status == 200, f"Failed: {status}"
    
    print("\nAPI Integration Tests Passed Successfully! All 20 endpoints verified.")

if __name__ == '__main__':
    # Wait for Django server to initialize fully
    time.sleep(2)
    run_tests()
