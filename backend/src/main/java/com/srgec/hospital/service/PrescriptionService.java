package com.srgec.hospital.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.srgec.hospital.entity.Appointment;
import com.srgec.hospital.entity.Prescription;
import com.srgec.hospital.repo.AppointmentRepository;
import com.srgec.hospital.repo.PrescriptionRepository;

@Service
public class PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    public Prescription addPrescription(Long appointmentId, Prescription prescription) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        prescription.setAppointment(appointment);
        prescription.setPrescriptionDate(LocalDate.now());
        return prescriptionRepository.save(prescription);
    }

    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    public Prescription getPrescriptionById(Long id) {
        return prescriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prescription not found"));
    }

    public Prescription getPrescriptionByAppointmentId(Long appointmentId) {
        return prescriptionRepository.findByAppointmentId(appointmentId);
    }

    public Prescription updatePrescription(Long id, Prescription updatedPrescription) {
        Prescription existing = getPrescriptionById(id);
        existing.setDiagnosis(updatedPrescription.getDiagnosis());
        existing.setMedicines(updatedPrescription.getMedicines());
        existing.setNotes(updatedPrescription.getNotes());
        return prescriptionRepository.save(existing);
    }

    public void deletePrescription(Long id) {
        prescriptionRepository.deleteById(id);
    }
}