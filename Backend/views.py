from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from . import db

def parse_json(request):
    try:
        return json.loads(request.body.decode('utf-8'))
    except Exception:
        return None

# ==================== PATIENT VIEWS ====================

@csrf_exempt
def get_patients(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed. Use GET.'}, status=405)
    try:
        patients = db.get_patients()
        return JsonResponse(patients, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_patient(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)
    data = parse_json(request)
    if not data or 'patient_name' not in data:
        return JsonResponse({'error': 'Invalid data. patient_name is required.'}, status=400)
    
    try:
        patient_id = db.add_patient(data)
        return JsonResponse({'message': 'Patient added successfully', 'patient_id': patient_id}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_patient(request, id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed. Use PUT.'}, status=405)
    data = parse_json(request)
    if not data:
        return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
    
    try:
        success = db.update_patient(id, data)
        if success:
            return JsonResponse({'message': f'Patient with ID {id} updated successfully'})
        else:
            return JsonResponse({'error': f'Patient with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_patient(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed. Use DELETE.'}, status=405)
    try:
        success = db.delete_patient(id)
        if success:
            return JsonResponse({'message': f'Patient with ID {id} deleted successfully'})
        else:
            return JsonResponse({'error': f'Patient with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ==================== DOCTOR VIEWS ====================

@csrf_exempt
def get_doctors(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed. Use GET.'}, status=405)
    try:
        doctors = db.get_doctors()
        return JsonResponse(doctors, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_doctor(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)
    data = parse_json(request)
    if not data or 'doctor_name' not in data:
        return JsonResponse({'error': 'Invalid data. doctor_name is required.'}, status=400)
    
    try:
        doctor_id = db.add_doctor(data)
        return JsonResponse({'message': 'Doctor added successfully', 'doctor_id': doctor_id}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_doctor(request, id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed. Use PUT.'}, status=405)
    data = parse_json(request)
    if not data:
        return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
    
    try:
        success = db.update_doctor(id, data)
        if success:
            return JsonResponse({'message': f'Doctor with ID {id} updated successfully'})
        else:
            return JsonResponse({'error': f'Doctor with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_doctor(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed. Use DELETE.'}, status=405)
    try:
        success = db.delete_doctor(id)
        if success:
            return JsonResponse({'message': f'Doctor with ID {id} deleted successfully'})
        else:
            return JsonResponse({'error': f'Doctor with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ==================== APPOINTMENT VIEWS ====================

@csrf_exempt
def get_appointments(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed. Use GET.'}, status=405)
    try:
        appointments = db.get_appointments()
        return JsonResponse(appointments, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_appointment(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)
    data = parse_json(request)
    if not data or 'patient_name' not in data or 'doctor_name' not in data:
        return JsonResponse({'error': 'Invalid data. patient_name and doctor_name are required.'}, status=400)
    
    try:
        appointment_id = db.add_appointment(data)
        return JsonResponse({'message': 'Appointment added successfully', 'appointment_id': appointment_id}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_appointment(request, id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed. Use PUT.'}, status=405)
    data = parse_json(request)
    if not data:
        return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
    
    try:
        success = db.update_appointment(id, data)
        if success:
            return JsonResponse({'message': f'Appointment with ID {id} updated successfully'})
        else:
            return JsonResponse({'error': f'Appointment with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_appointment(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed. Use DELETE.'}, status=405)
    try:
        success = db.delete_appointment(id)
        if success:
            return JsonResponse({'message': f'Appointment with ID {id} deleted successfully'})
        else:
            return JsonResponse({'error': f'Appointment with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ==================== MEDICAL RECORD VIEWS ====================

@csrf_exempt
def get_records(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed. Use GET.'}, status=405)
    try:
        records = db.get_records()
        return JsonResponse(records, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_record(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)
    data = parse_json(request)
    if not data or 'patient_name' not in data or 'doctor_name' not in data:
        return JsonResponse({'error': 'Invalid data. patient_name and doctor_name are required.'}, status=400)
    
    try:
        record_id = db.add_record(data)
        return JsonResponse({'message': 'Medical record added successfully', 'record_id': record_id}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_record(request, id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed. Use PUT.'}, status=405)
    data = parse_json(request)
    if not data:
        return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
    
    try:
        success = db.update_record(id, data)
        if success:
            return JsonResponse({'message': f'Medical record with ID {id} updated successfully'})
        else:
            return JsonResponse({'error': f'Medical record with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_record(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed. Use DELETE.'}, status=405)
    try:
        success = db.delete_record(id)
        if success:
            return JsonResponse({'message': f'Medical record with ID {id} deleted successfully'})
        else:
            return JsonResponse({'error': f'Medical record with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# ==================== BILLING VIEWS ====================

@csrf_exempt
def get_bills(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method not allowed. Use GET.'}, status=405)
    try:
        bills = db.get_bills()
        return JsonResponse(bills, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def add_bill(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)
    data = parse_json(request)
    if not data or 'patient_name' not in data:
        return JsonResponse({'error': 'Invalid data. patient_name is required.'}, status=400)
    
    try:
        bill_id = db.add_bill(data)
        return JsonResponse({'message': 'Bill generated successfully', 'bill_id': bill_id}, status=201)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def update_bill(request, id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method not allowed. Use PUT.'}, status=405)
    data = parse_json(request)
    if not data:
        return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
    
    try:
        success = db.update_bill(id, data)
        if success:
            return JsonResponse({'message': f'Bill with ID {id} updated successfully'})
        else:
            return JsonResponse({'error': f'Bill with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
def delete_bill(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method not allowed. Use DELETE.'}, status=405)
    try:
        success = db.delete_bill(id)
        if success:
            return JsonResponse({'message': f'Bill with ID {id} deleted successfully'})
        else:
            return JsonResponse({'error': f'Bill with ID {id} not found'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
