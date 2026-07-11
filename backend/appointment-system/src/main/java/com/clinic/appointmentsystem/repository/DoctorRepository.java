package com.clinic.appointmentsystem.repository;

import com.clinic.appointmentsystem.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByEmail(String email);

    boolean existsByEmail(String email);

    // Search by name (case-insensitive, partial match) with pagination
    Page<Doctor> findByDoctorNameContainingIgnoreCase(String name, Pageable pageable);

    // Filter by specialization with pagination
    Page<Doctor> findBySpecializationContainingIgnoreCase(String specialization, Pageable pageable);
}