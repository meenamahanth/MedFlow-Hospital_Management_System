package com.srgec.hospital.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.srgec.hospital.entity.Bill;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {

    Bill findByAppointmentId(Long appointmentId);
}