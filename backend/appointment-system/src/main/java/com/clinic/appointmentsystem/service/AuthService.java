package com.clinic.appointmentsystem.service;

import com.clinic.appointmentsystem.dto.request.LoginRequestDto;
import com.clinic.appointmentsystem.dto.response.LoginResponseDto;

public interface AuthService {
    LoginResponseDto login(LoginRequestDto dto);
}