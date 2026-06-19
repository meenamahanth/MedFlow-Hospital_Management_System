package com.srgec.hospital.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.srgec.hospital.entity.Appointment;
import com.srgec.hospital.entity.Bill;
import com.srgec.hospital.repo.AppointmentRepository;
import com.srgec.hospital.repo.BillRepository;

@Service
public class BillService {

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    public Bill createBill(Long appointmentId, Double amount) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        Bill existingBill = billRepository.findByAppointmentId(appointmentId);
        if (existingBill != null) {
            throw new RuntimeException("Bill already exists for this appointment");
        }

        Bill bill = new Bill();
        bill.setAppointment(appointment);
        bill.setTotalAmount(amount);
        bill.setPaymentStatus("PENDING");
        bill.setBillDate(LocalDate.now());

        return billRepository.save(bill);
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public Bill getBillById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));
    }

    public Bill getBillByAppointmentId(Long appointmentId) {
        return billRepository.findByAppointmentId(appointmentId);
    }

    public Bill updatePaymentStatus(Long id, String status) {
        Bill bill = getBillById(id);
        bill.setPaymentStatus(status);
        return billRepository.save(bill);
    }

    public void deleteBill(Long id) {
        billRepository.deleteById(id);
    }
}