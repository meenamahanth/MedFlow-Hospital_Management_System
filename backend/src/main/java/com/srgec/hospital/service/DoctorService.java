package com.srgec.hospital.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.srgec.hospital.entity.Doctor;
import com.srgec.hospital.repo.DoctorRepository;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorService(DoctorRepository doctorRepository, PasswordEncoder passwordEncoder) {
        this.doctorRepository = doctorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Doctor addDoctor(Doctor doctor) {
        if (doctorRepository.findByEmail(doctor.getEmail()) != null) {
            throw new IllegalArgumentException("Doctor email already exists");
        }
        doctor.setPassword(passwordEncoder.encode(doctor.getPassword()));
        return doctorRepository.save(doctor);
    }

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
    }

    public Doctor getDoctorByEmail(String email) {
        return doctorRepository.findByEmail(email);
    }

    public Doctor updateDoctor(Long id, Doctor updatedDoctor) {
        Doctor existing = getDoctorById(id);
        
        // Ensure email uniqueness on update
        if (!existing.getEmail().equalsIgnoreCase(updatedDoctor.getEmail())) {
            if (doctorRepository.findByEmail(updatedDoctor.getEmail()) != null) {
                throw new IllegalArgumentException("Email already taken by another doctor");
            }
            existing.setEmail(updatedDoctor.getEmail());
        }
        
        existing.setName(updatedDoctor.getName());
        
        // Only update and hash password if a new password is provided
        if (updatedDoctor.getPassword() != null && !updatedDoctor.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(updatedDoctor.getPassword()));
        }
        
        existing.setSpecialization(updatedDoctor.getSpecialization());
        existing.setDepartment(updatedDoctor.getDepartment());
        existing.setPhoneNumber(updatedDoctor.getPhoneNumber());
        existing.setAvailableTime(updatedDoctor.getAvailableTime());
        return doctorRepository.save(existing);
    }

    public void deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
    }

    public Doctor login(String email, String password) {
        Doctor doctor = doctorRepository.findByEmail(email);
        if (doctor != null && passwordEncoder.matches(password, doctor.getPassword())) {
            return doctor;
        }
        return null;
    }
}