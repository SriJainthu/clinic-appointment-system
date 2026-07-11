package com.clinic.appointmentsystem.service.impl;

import com.clinic.appointmentsystem.dto.response.DashboardStatsDto;
import com.clinic.appointmentsystem.repository.AppointmentRepository;
import com.clinic.appointmentsystem.repository.DoctorRepository;
import com.clinic.appointmentsystem.repository.PatientRepository;
import com.clinic.appointmentsystem.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;

    @Override
    public DashboardStatsDto getStats() {
        return DashboardStatsDto.builder()
                .totalDoctors(doctorRepository.count())
                .totalPatients(patientRepository.count())
                .todaysAppointments(appointmentRepository.countByAppointmentDate(LocalDate.now()))
                .completedAppointments(appointmentRepository.countByStatus("Completed"))
                .pendingAppointments(appointmentRepository.countByStatus("Scheduled"))
                .cancelledAppointments(appointmentRepository.countByStatus("Cancelled"))
                .build();
    }
}