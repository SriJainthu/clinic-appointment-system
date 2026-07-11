package com.clinic.appointmentsystem.repository;

import com.clinic.appointmentsystem.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByEmail(String email);

    boolean existsByEmail(String email);

    Page<Patient> findByPatientNameContainingIgnoreCase(String name, Pageable pageable);
}