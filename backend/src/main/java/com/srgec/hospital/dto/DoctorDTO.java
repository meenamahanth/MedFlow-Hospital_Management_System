package com.srgec.hospital.dto;

/**
 * Data Transfer Object for Doctor responses.
 * Deliberately excludes the password field to prevent
 * credential exposure in API responses.
 */
public class DoctorDTO {

    private Long id;
    private String name;
    private String email;
    private String specialization;
    private String department;
    private String phoneNumber;
    private String availableTime;

    public DoctorDTO() {}

    public DoctorDTO(Long id, String name, String email,
                     String specialization, String department,
                     String phoneNumber, String availableTime) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.specialization = specialization;
        this.department = department;
        this.phoneNumber = phoneNumber;
        this.availableTime = availableTime;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getAvailableTime() { return availableTime; }
    public void setAvailableTime(String availableTime) { this.availableTime = availableTime; }
}
