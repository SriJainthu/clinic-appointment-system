package com.clinic.appointmentsystem.service.impl;

import com.clinic.appointmentsystem.dto.request.PatientRequestDto;
import com.clinic.appointmentsystem.dto.response.PatientResponseDto;
import com.clinic.appointmentsystem.entity.Patient;
import com.clinic.appointmentsystem.exception.DuplicateResourceException;
import com.clinic.appointmentsystem.exception.ResourceNotFoundException;
import com.clinic.appointmentsystem.repository.PatientRepository;
import com.clinic.appointmentsystem.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public PatientResponseDto createPatient(PatientRequestDto dto) {
        if (patientRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Patient already exists with email: " + dto.getEmail());
        }

        Patient patient = Patient.builder()
                .patientName(dto.getPatientName())
                .age(dto.getAge())
                .gender(dto.getGender())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .address(dto.getAddress())
                .build();

        return mapToResponseDto(patientRepository.save(patient));
    }

    @Override
    public PatientResponseDto updatePatient(Long id, PatientRequestDto dto) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));

        if (!patient.getEmail().equals(dto.getEmail()) && patientRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Email already in use: " + dto.getEmail());
        }

        patient.setPatientName(dto.getPatientName());
        patient.setAge(dto.getAge());
        patient.setGender(dto.getGender());
        patient.setPhone(dto.getPhone());
        patient.setEmail(dto.getEmail());
        patient.setAddress(dto.getAddress());

        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            patient.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        return mapToResponseDto(patientRepository.save(patient));
    }

    @Override
    public PatientResponseDto getPatientById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
        return mapToResponseDto(patient);
    }

    @Override
    public void deletePatient(Long id) {
        if (!patientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Patient not found with id: " + id);
        }
        patientRepository.deleteById(id);
    }

    @Override
    public Page<PatientResponseDto> getAllPatients(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return patientRepository.findAll(pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<PatientResponseDto> searchPatientsByName(String name, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return patientRepository.findByPatientNameContainingIgnoreCase(name, pageable).map(this::mapToResponseDto);
    }

    private PatientResponseDto mapToResponseDto(Patient patient) {
        return PatientResponseDto.builder()
                .patientId(patient.getPatientId())
                .patientName(patient.getPatientName())
                .age(patient.getAge())
                .gender(patient.getGender())
                .phone(patient.getPhone())
                .email(patient.getEmail())
                .address(patient.getAddress())
                .build();
    }
}