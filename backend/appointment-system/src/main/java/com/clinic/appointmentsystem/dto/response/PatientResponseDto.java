package com.clinic.appointmentsystem.dto.response;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class PatientResponseDto {
    private Long patientId;
    private String patientName;
    private Integer age;
    private String gender;
    private String phone;
    private String email;
    private String address;
}