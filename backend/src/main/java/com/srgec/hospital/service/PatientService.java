package com.srgec.hospital.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.srgec.hospital.entity.Patient;
import com.srgec.hospital.repo.PatientRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public PatientService(PatientRepository patientRepository, PasswordEncoder passwordEncoder) {
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Patient addPatient(Patient patient) {
        if (patientRepository.findByEmail(patient.getEmail()) != null) {
            throw new IllegalArgumentException("Patient email already exists");
        }
        patient.setPassword(passwordEncoder.encode(patient.getPassword()));
        return patientRepository.save(patient);
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
    }

    public Patient getPatientByEmail(String email) {
        return patientRepository.findByEmail(email);
    }

    public Patient updatePatient(Long id, Patient updatedPatient) {
        Patient existing = getPatientById(id);
        
        // Ensure email uniqueness on update
        if (!existing.getEmail().equalsIgnoreCase(updatedPatient.getEmail())) {
            if (patientRepository.findByEmail(updatedPatient.getEmail()) != null) {
                throw new IllegalArgumentException("Email already taken by another patient");
            }
            existing.setEmail(updatedPatient.getEmail());
        }
        
        existing.setName(updatedPatient.getName());
        
        // Only update and hash password if a new password is provided
        if (updatedPatient.getPassword() != null && !updatedPatient.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(updatedPatient.getPassword()));
        }
        
        existing.setPhoneNumber(updatedPatient.getPhoneNumber());
        existing.setAddress(updatedPatient.getAddress());
        existing.setAge(updatedPatient.getAge());
        existing.setGender(updatedPatient.getGender());
        existing.setBloodGroup(updatedPatient.getBloodGroup());
        return patientRepository.save(existing);
    }

    public void deletePatient(Long id) {
        patientRepository.deleteById(id);
    }

    public Patient login(String email, String password) {
        Patient patient = patientRepository.findByEmail(email);
        if (patient != null && passwordEncoder.matches(password, patient.getPassword())) {
            return patient;
        }
        return null;
    }
}