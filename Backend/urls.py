"""
URL configuration for Backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Patient Management APIs
    path('patients/add/', views.add_patient, name='add_patient'),
    path('patients/', views.get_patients, name='get_patients'),
    path('patients/update/<int:id>/', views.update_patient, name='update_patient'),
    path('patients/delete/<int:id>/', views.delete_patient, name='delete_patient'),
    
    # Doctor Management APIs
    path('doctors/add/', views.add_doctor, name='add_doctor'),
    path('doctors/', views.get_doctors, name='get_doctors'),
    path('doctors/update/<int:id>/', views.update_doctor, name='update_doctor'),
    path('doctors/delete/<int:id>/', views.delete_doctor, name='delete_doctor'),
    
    # Appointment Management APIs
    path('appointments/add/', views.add_appointment, name='add_appointment'),
    path('appointments/', views.get_appointments, name='get_appointments'),
    path('appointments/update/<int:id>/', views.update_appointment, name='update_appointment'),
    path('appointments/delete/<int:id>/', views.delete_appointment, name='delete_appointment'),
    
    # Medical Record Management APIs
    path('records/add/', views.add_record, name='add_record'),
    path('records/', views.get_records, name='get_records'),
    path('records/update/<int:id>/', views.update_record, name='update_record'),
    path('records/delete/<int:id>/', views.delete_record, name='delete_record'),
    
    # Billing Management APIs
    path('bills/add/', views.add_bill, name='add_bill'),
    path('bills/', views.get_bills, name='get_bills'),
    path('bills/update/<int:id>/', views.update_bill, name='update_bill'),
    path('bills/delete/<int:id>/', views.delete_bill, name='delete_bill'),
]
