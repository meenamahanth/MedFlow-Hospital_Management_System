package com.srgec.hospital.dto;

/**
 * Data Transfer Object for Patient responses.
 * Deliberately excludes the password field to prevent
 * credential exposure in API responses.
 */
public class PatientDTO {

    private Long id;
    private String name;
    private String email;
    private String phoneNumber;
    private String address;
    private Integer age;
    private String gender;
    private String bloodGroup;

    public PatientDTO() {}

    public PatientDTO(Long id, String name, String email, String phoneNumber,
                      String address, Integer age, String gender, String bloodGroup) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.address = address;
        this.age = age;
        this.gender = gender;
        this.bloodGroup = bloodGroup;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
}
