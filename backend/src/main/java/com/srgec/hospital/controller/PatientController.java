package com.srgec.hospital.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.srgec.hospital.dto.PatientDTO;
import com.srgec.hospital.entity.Patient;
import com.srgec.hospital.service.PatientService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    @Autowired
    private PatientService patientService;

    private PatientDTO convertToDTO(Patient patient) {
        if (patient == null) return null;
        return new PatientDTO(
            patient.getId(),
            patient.getName(),
            patient.getEmail(),
            patient.getPhoneNumber(),
            patient.getAddress(),
            patient.getAge(),
            patient.getGender(),
            patient.getBloodGroup()
        );
    }

    @PostMapping("/add")
    public ResponseEntity<PatientDTO> addPatient(@Valid @RequestBody Patient patient) {
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(patientService.addPatient(patient)));
    }

    @GetMapping("/all")
    public ResponseEntity<List<PatientDTO>> getAllPatients() {
        List<PatientDTO> list = patientService.getAllPatients().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientDTO> getPatientById(@PathVariable Long id) {
        return ResponseEntity.ok(convertToDTO(patientService.getPatientById(id)));
    }

    @GetMapping("/find/{email}")
    public ResponseEntity<?> findByEmail(@PathVariable String email) {
        Patient patient = patientService.getPatientByEmail(email);
        if (patient == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Patient not found");
        }
        return ResponseEntity.ok(convertToDTO(patient));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<PatientDTO> updatePatient(@PathVariable Long id, @RequestBody Patient patient) {
        return ResponseEntity.ok(convertToDTO(patientService.updatePatient(id, patient)));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deletePatient(@PathVariable Long id) {
        patientService.deletePatient(id);
        return ResponseEntity.ok("Patient deleted successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Patient patient) {
        Patient loggedIn = patientService.login(patient.getEmail(), patient.getPassword());
        if (loggedIn == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
        return ResponseEntity.ok("Patient login success");
    }
}