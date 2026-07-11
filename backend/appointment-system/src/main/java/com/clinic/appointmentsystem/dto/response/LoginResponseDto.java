package com.clinic.appointmentsystem.dto.response;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class LoginResponseDto {
    private String token;
    private String role;
    private Long userId;
    private String name;
}