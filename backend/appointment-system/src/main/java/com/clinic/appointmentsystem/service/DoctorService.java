package com.clinic.appointmentsystem.service;

import com.clinic.appointmentsystem.dto.request.DoctorRequestDto;
import com.clinic.appointmentsystem.dto.response.DoctorResponseDto;
import org.springframework.data.domain.Page;

public interface DoctorService {
    DoctorResponseDto createDoctor(DoctorRequestDto dto);
    DoctorResponseDto updateDoctor(Long id, DoctorRequestDto dto);
    DoctorResponseDto getDoctorById(Long id);
    void deleteDoctor(Long id);
    Page<DoctorResponseDto> getAllDoctors(int page, int size);
    Page<DoctorResponseDto> searchDoctorsByName(String name, int page, int size);
    Page<DoctorResponseDto> filterBySpecialization(String specialization, int page, int size);
}