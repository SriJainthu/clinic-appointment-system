package com.clinic.appointmentsystem.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class DoctorResponseDto {
    private Long doctorId;
    private String doctorName;
    private String specialization;
    private Integer experience;
    private String phone;
    private String email;
    private String gender;
    private String availability;
    private BigDecimal consultationFee;
}