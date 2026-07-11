package com.clinic.appointmentsystem.dto.response;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class DashboardStatsDto {
    private long totalDoctors;
    private long totalPatients;
    private long todaysAppointments;
    private long completedAppointments;
    private long pendingAppointments;
    private long cancelledAppointments;
}