package com.clinic.appointmentsystem.service.impl;

import com.clinic.appointmentsystem.dto.request.DoctorRequestDto;
import com.clinic.appointmentsystem.dto.response.DoctorResponseDto;
import com.clinic.appointmentsystem.entity.Doctor;
import com.clinic.appointmentsystem.exception.DuplicateResourceException;
import com.clinic.appointmentsystem.exception.ResourceNotFoundException;
import com.clinic.appointmentsystem.repository.DoctorRepository;
import com.clinic.appointmentsystem.service.DoctorService;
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
public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public DoctorResponseDto createDoctor(DoctorRequestDto dto) {
        if (doctorRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Doctor already exists with email: " + dto.getEmail());
        }

        Doctor doctor = Doctor.builder()
                .doctorName(dto.getDoctorName())
                .specialization(dto.getSpecialization())
                .experience(dto.getExperience())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .gender(dto.getGender())
                .availability(dto.getAvailability() != null ? dto.getAvailability() : "AVAILABLE")
                .consultationFee(dto.getConsultationFee())
                .build();

        Doctor saved = doctorRepository.save(doctor);
        return mapToResponseDto(saved);
    }

    @Override
    public DoctorResponseDto updateDoctor(Long id, DoctorRequestDto dto) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));

        // if email is being changed, make sure the new one isn't already taken by someone else
        if (!doctor.getEmail().equals(dto.getEmail()) && doctorRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Email already in use: " + dto.getEmail());
        }

        doctor.setDoctorName(dto.getDoctorName());
        doctor.setSpecialization(dto.getSpecialization());
        doctor.setExperience(dto.getExperience());
        doctor.setPhone(dto.getPhone());
        doctor.setEmail(dto.getEmail());
        doctor.setGender(dto.getGender());
        doctor.setAvailability(dto.getAvailability());
        doctor.setConsultationFee(dto.getConsultationFee());

        // only re-hash password if a new one was actually provided
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            doctor.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        return mapToResponseDto(doctorRepository.save(doctor));
    }

    @Override
    public DoctorResponseDto getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        return mapToResponseDto(doctor);
    }

    @Override
    public void deleteDoctor(Long id) {
        if (!doctorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Doctor not found with id: " + id);
        }
        doctorRepository.deleteById(id);
    }

    @Override
    public Page<DoctorResponseDto> getAllDoctors(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.findAll(pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<DoctorResponseDto> searchDoctorsByName(String name, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.findByDoctorNameContainingIgnoreCase(name, pageable).map(this::mapToResponseDto);
    }

    @Override
    public Page<DoctorResponseDto> filterBySpecialization(String specialization, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.findBySpecializationContainingIgnoreCase(specialization, pageable).map(this::mapToResponseDto);
    }

    private DoctorResponseDto mapToResponseDto(Doctor doctor) {
        return DoctorResponseDto.builder()
                .doctorId(doctor.getDoctorId())
                .doctorName(doctor.getDoctorName())
                .specialization(doctor.getSpecialization())
                .experience(doctor.getExperience())
                .phone(doctor.getPhone())
                .email(doctor.getEmail())
                .gender(doctor.getGender())
                .availability(doctor.getAvailability())
                .consultationFee(doctor.getConsultationFee())
                .build();
    }
}