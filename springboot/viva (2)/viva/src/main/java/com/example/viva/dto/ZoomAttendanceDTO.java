package com.example.viva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ZoomAttendanceDTO {
    private String meetingId;
    private String meetingLink;
    private int teacherDurationMins;
    private int learnerDurationMins;
    private String teacherJoinTime;
    private String teacherLeaveTime;
    private String learnerJoinTime;
    private String learnerLeaveTime;
    private boolean zoomAttendanceSynced;
    private String statusMessage;
}
