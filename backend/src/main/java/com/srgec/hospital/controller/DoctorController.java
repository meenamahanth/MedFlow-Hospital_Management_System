package com.srgec.hospital.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.srgec.hospital.dto.DoctorDTO;
import com.srgec.hospital.entity.Doctor;
import com.srgec.hospital.service.DoctorService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    private DoctorDTO convertToDTO(Doctor doctor) {
        if (doctor == null) return null;
        return new DoctorDTO(
            doctor.getId(),
            doctor.getName(),
            doctor.getEmail(),
            doctor.getSpecialization(),
            doctor.getDepartment(),
            doctor.getPhoneNumber(),
            doctor.getAvailableTime()
        );
    }

    @PostMapping("/add")
    public ResponseEntity<DoctorDTO> addDoctor(@Valid @RequestBody Doctor doctor) {
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(doctorService.addDoctor(doctor)));
    }

    @GetMapping("/all")
    public ResponseEntity<List<DoctorDTO>> getAllDoctors() {
        List<DoctorDTO> list = doctorService.getAllDoctors().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorDTO> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(convertToDTO(doctorService.getDoctorById(id)));
    }

    @GetMapping("/find/{email}")
    public ResponseEntity<?> findByEmail(@PathVariable String email) {
        Doctor doctor = doctorService.getDoctorByEmail(email);
        if (doctor == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Doctor not found");
        }
        return ResponseEntity.ok(convertToDTO(doctor));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<DoctorDTO> updateDoctor(@PathVariable Long id, @RequestBody Doctor doctor) {
        return ResponseEntity.ok(convertToDTO(doctorService.updateDoctor(id, doctor)));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteDoctor(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        return ResponseEntity.ok("Doctor deleted successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Doctor doctor) {
        Doctor loggedIn = doctorService.login(doctor.getEmail(), doctor.getPassword());
        if (loggedIn == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
        return ResponseEntity.ok("Doctor login success");
    }
}