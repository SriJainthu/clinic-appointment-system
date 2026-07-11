package com.clinic.appointmentsystem.dto.response;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AppointmentResponseDto {
    private Long appointmentId;
    private Long doctorId;
    private String doctorName;
    private String specialization;
    private Long patientId;
    private String patientName;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private String status;
}