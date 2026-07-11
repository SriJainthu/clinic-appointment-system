package com.clinic.appointmentsystem.service.impl;

import com.clinic.appointmentsystem.dto.request.AppointmentRequestDto;
import com.clinic.appointmentsystem.dto.response.AppointmentResponseDto;
import com.clinic.appointmentsystem.entity.Appointment;
import com.clinic.appointmentsystem.entity.Doctor;
import com.clinic.appointmentsystem.entity.Patient;
import com.clinic.appointmentsystem.exception.AppointmentConflictException;
import com.clinic.appointmentsystem.exception.ResourceNotFoundException;
import com.clinic.appointmentsystem.repository.AppointmentRepository;
import com.clinic.appointmentsystem.repository.DoctorRepository;
import com.clinic.appointmentsystem.repository.PatientRepository;
import com.clinic.appointmentsystem.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AppointmentServiceImpl implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    @Override
    public AppointmentResponseDto bookAppointment(AppointmentRequestDto dto) {
        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + dto.getDoctorId()));

        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + dto.getPatientId()));

        checkForConflict(dto.getDoctorId(), dto.getAppointmentDate(), dto.getAppointmentTime(), null);

        Appointment appointment = Appointment.builder()
                .doctor(doctor)
                .patient(patient)
                .appointmentDate(dto.getAppointmentDate())
                .appointmentTime(dto.getAppointmentTime())
                .status("Scheduled")
                .build();

        return mapToResponseDto(appointmentRepository.save(appointment));
    }

    @Override
    public AppointmentResponseDto updateAppointment(Long id, AppointmentRequestDto dto) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + dto.getDoctorId()));

        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + dto.getPatientId()));

        // exclude this appointment itself from the conflict check
        checkForConflict(dto.getDoctorId(), dto.getAppointmentDate(), dto.getAppointmentTime(), id);

        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(dto.getAppointmentDate());
        appointment.setAppointmentTime(dto.getAppointmentTime());

        return mapToResponseDto(appointmentRepository.save(appointment));
    }

    @Override
    public AppointmentResponseDto updateStatus(Long id, String status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        appointment.setStatus(status);
        return mapToResponseDto(appointmentRepository.save(appointment));
    }

    @Override
    public void cancelAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        appointment.setStatus("Cancelled");
        appointmentRepository.save(appointment);
    }

    @Override
    public AppointmentResponseDto getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        return mapToResponseDto(appointment);
    }

    @Override
    public Page<AppointmentResponseDto> getAllAppointments(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return appointmentRepository.findAll(pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<AppointmentResponseDto> filterByDate(LocalDate date, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return appointmentRepository.findByAppointmentDate(date, pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<AppointmentResponseDto> filterByDoctor(Long doctorId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return appointmentRepository.findByDoctor_DoctorId(doctorId, pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<AppointmentResponseDto> filterByStatus(String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return appointmentRepository.findByStatus(status, pageable).map(this::mapToResponseDto);
    }

    // prevents double-booking a doctor at the same date+time
    private void checkForConflict(Long doctorId, LocalDate date, java.time.LocalTime time, Long excludeAppointmentId) {
        List<Appointment> existing = appointmentRepository.findByDoctor_DoctorIdAndAppointmentDate(doctorId, date);
        boolean conflict = existing.stream()
                .filter(a -> excludeAppointmentId == null || !a.getAppointmentId().equals(excludeAppointmentId))
                .anyMatch(a -> a.getAppointmentTime().equals(time) && !a.getStatus().equals("Cancelled"));

        if (conflict) {
            throw new AppointmentConflictException("Doctor is already booked at " + time + " on " + date);
        }
    }

    private AppointmentResponseDto mapToResponseDto(Appointment appointment) {
        return AppointmentResponseDto.builder()
                .appointmentId(appointment.getAppointmentId())
                .doctorId(appointment.getDoctor().getDoctorId())
                .doctorName(appointment.getDoctor().getDoctorName())
                .specialization(appointment.getDoctor().getSpecialization())
                .patientId(appointment.getPatient().getPatientId())
                .patientName(appointment.getPatient().getPatientName())
                .appointmentDate(appointment.getAppointmentDate())
                .appointmentTime(appointment.getAppointmentTime())
                .status(appointment.getStatus())
                .build();
    }
}