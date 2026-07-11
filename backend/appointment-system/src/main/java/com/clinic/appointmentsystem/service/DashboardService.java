package com.clinic.appointmentsystem.service;

import com.clinic.appointmentsystem.dto.response.DashboardStatsDto;

public interface DashboardService {
    DashboardStatsDto getStats();
}