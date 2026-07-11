package com.clinic.appointmentsystem.service;

import com.clinic.appointmentsystem.dto.request.PatientRequestDto;
import com.clinic.appointmentsystem.dto.response.PatientResponseDto;
import org.springframework.data.domain.Page;

public interface PatientService {
    PatientResponseDto createPatient(PatientRequestDto dto);
    PatientResponseDto updatePatient(Long id, PatientRequestDto dto);
    PatientResponseDto getPatientById(Long id);
    void deletePatient(Long id);
    Page<PatientResponseDto> getAllPatients(int page, int size);
    Page<PatientResponseDto> searchPatientsByName(String name, int page, int size);
}