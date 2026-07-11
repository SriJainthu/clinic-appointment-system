package com.clinic.appointmentsystem.security;

import com.clinic.appointmentsystem.entity.Admin;
import com.clinic.appointmentsystem.entity.Doctor;
import com.clinic.appointmentsystem.entity.Patient;
import com.clinic.appointmentsystem.repository.AdminRepository;
import com.clinic.appointmentsystem.repository.DoctorRepository;
import com.clinic.appointmentsystem.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final AdminRepository adminRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    @Override
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {

        Optional<Admin> admin = adminRepository.findByUsername(usernameOrEmail);
        if (admin.isPresent()) {
            Admin a = admin.get();
            return new CustomUserDetails(a.getAdminId(), a.getUsername(), a.getPassword(), "ADMIN");
        }

        Optional<Doctor> doctor = doctorRepository.findByEmail(usernameOrEmail);
        if (doctor.isPresent()) {
            Doctor d = doctor.get();
            return new CustomUserDetails(d.getDoctorId(), d.getEmail(), d.getPassword(), "DOCTOR");
        }

        Optional<Patient> patient = patientRepository.findByEmail(usernameOrEmail);
        if (patient.isPresent()) {
            Patient p = patient.get();
            return new CustomUserDetails(p.getPatientId(), p.getEmail(), p.getPassword(), "PATIENT");
        }

        throw new UsernameNotFoundException("User not found: " + usernameOrEmail);
    }
}