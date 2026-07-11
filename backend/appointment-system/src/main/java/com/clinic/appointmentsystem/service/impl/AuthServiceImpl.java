package com.clinic.appointmentsystem.service.impl;

import com.clinic.appointmentsystem.dto.request.LoginRequestDto;
import com.clinic.appointmentsystem.dto.response.LoginResponseDto;
import com.clinic.appointmentsystem.exception.InvalidCredentialsException;
import com.clinic.appointmentsystem.security.CustomUserDetails;
import com.clinic.appointmentsystem.security.JwtUtil;
import com.clinic.appointmentsystem.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Override
    public LoginResponseDto login(LoginRequestDto dto) {
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword())
            );

            CustomUserDetails userDetails = (CustomUserDetails) auth.getPrincipal();

            String token = jwtUtil.generateToken(userDetails.getUsername(), userDetails.getRole(), userDetails.getId());

            return LoginResponseDto.builder()
                    .token(token)
                    .role(userDetails.getRole())
                    .userId(userDetails.getId())
                    .name(userDetails.getUsername())
                    .build();

        } catch (BadCredentialsException ex) {
            throw new InvalidCredentialsException("Invalid username or password");
        }
    }
}