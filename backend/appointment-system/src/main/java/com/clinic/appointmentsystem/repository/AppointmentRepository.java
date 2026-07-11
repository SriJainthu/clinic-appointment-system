package com.clinic.appointmentsystem.repository;

import com.clinic.appointmentsystem.entity.Appointment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    Page<Appointment> findByStatus(String status, Pageable pageable);

    Page<Appointment> findByAppointmentDate(LocalDate date, Pageable pageable);

    Page<Appointment> findByDoctor_DoctorId(Long doctorId, Pageable pageable);

    Page<Appointment> findByPatient_PatientId(Long patientId, Pageable pageable);

    long countByAppointmentDate(LocalDate date);

    long countByStatus(String status);

    List<Appointment> findByDoctor_DoctorIdAndAppointmentDate(Long doctorId, LocalDate date);
}