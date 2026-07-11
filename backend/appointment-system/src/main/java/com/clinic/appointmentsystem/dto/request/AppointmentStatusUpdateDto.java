package com.clinic.appointmentsystem.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class AppointmentStatusUpdateDto {

    @NotBlank
    @Pattern(regexp = "Scheduled|Completed|Cancelled", message = "Status must be Scheduled, Completed, or Cancelled")
    private String status;
}