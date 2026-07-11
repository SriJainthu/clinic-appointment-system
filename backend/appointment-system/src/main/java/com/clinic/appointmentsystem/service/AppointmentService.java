package com.clinic.appointmentsystem.service;

import com.clinic.appointmentsystem.dto.request.AppointmentRequestDto;
import com.clinic.appointmentsystem.dto.response.AppointmentResponseDto;
import org.springframework.data.domain.Page;
import java.time.LocalDate;

public interface AppointmentService {
    AppointmentResponseDto bookAppointment(AppointmentRequestDto dto);
    AppointmentResponseDto updateAppointment(Long id, AppointmentRequestDto dto);
    AppointmentResponseDto updateStatus(Long id, String status);
    void cancelAppointment(Long id);
    AppointmentResponseDto getAppointmentById(Long id);
    Page<AppointmentResponseDto> getAllAppointments(int page, int size);
    Page<AppointmentResponseDto> filterByDate(LocalDate date, int page, int size);
    Page<AppointmentResponseDto> filterByDoctor(Long doctorId, int page, int size);
    Page<AppointmentResponseDto> filterByStatus(String status, int page, int size);
}