package com.example.viva.controller;

import com.example.viva.dto.ZoomAttendanceDTO;
import com.example.viva.entity.Session;
import com.example.viva.entity.SessionParticipant;
import com.example.viva.service.SessionService;
import com.example.viva.service.ZoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/sessions")
public class SessionController {

    @Autowired
    private SessionService sessionService;

    @Autowired
    private ZoomService zoomService;

    /**
     * Create a new teaching session.
     * URL: POST http://localhost:8080/api/v1/sessions
     */
    @PostMapping
    public ResponseEntity<Session> createSession(@RequestBody Map<String, Object> request) {
        Long hostId = Long.valueOf(request.get("hostId").toString());
        Long skillId = Long.valueOf(request.get("skillId").toString());
        String title = request.get("title").toString();
        String description = request.getOrDefault("description", "").toString();
        LocalDateTime scheduledAt = LocalDateTime.parse(request.get("scheduledAt").toString());
        int durationMinutes = Integer.parseInt(request.get("durationMinutes").toString());
        int maxParticipants = Integer.parseInt(request.getOrDefault("maxParticipants", "10").toString());
        String meetingLink = request.getOrDefault("meetingLink", "").toString();

        Session session = sessionService.createSession(hostId, skillId, title,
                description, scheduledAt, durationMinutes, maxParticipants, meetingLink);
        return new ResponseEntity<>(session, HttpStatus.CREATED);
    }

    /**
     * Get all upcoming sessions.
     * URL: GET http://localhost:8080/api/v1/sessions/upcoming
     */
    @GetMapping("/upcoming")
    public ResponseEntity<List<Session>> getUpcomingSessions() {
        return ResponseEntity.ok(sessionService.getUpcomingSessions());
    }

    /**
     * Get sessions by host.
     * URL: GET http://localhost:8080/api/v1/sessions/host/{hostId}
     */
    @GetMapping("/host/{hostId}")
    public ResponseEntity<List<Session>> getSessionsByHost(@PathVariable Long hostId) {
        return ResponseEntity.ok(sessionService.getSessionsByHost(hostId));
    }

    /**
     * Get all sessions for a user (as Teacher or Learner).
     * URL: GET http://localhost:8080/api/v1/sessions/user/{userId}
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Session>> getSessionsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(sessionService.getSessionsByUserId(userId));
    }

    /**
     * Get session by ID.
     * URL: GET http://localhost:8080/api/v1/sessions/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<Session> getSessionById(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.getSessionById(id));
    }

    /**
     * Join a session.
     * URL: POST http://localhost:8080/api/v1/sessions/{sessionId}/join
     */
    @PostMapping("/{sessionId}/join")
    public ResponseEntity<SessionParticipant> joinSession(
            @PathVariable Long sessionId,
            @RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        SessionParticipant participant = sessionService.joinSession(sessionId, userId);
        return new ResponseEntity<>(participant, HttpStatus.CREATED);
    }

    /**
     * Get participants for a session.
     * URL: GET http://localhost:8080/api/v1/sessions/{sessionId}/participants
     */
    @GetMapping("/{sessionId}/participants")
    public ResponseEntity<List<SessionParticipant>> getParticipants(@PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionService.getParticipants(sessionId));
    }

    /**
     * Complete a session.
     * URL: PUT http://localhost:8080/api/v1/sessions/{id}/complete
     */
    @PutMapping("/{id}/complete")
    public ResponseEntity<Session> completeSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.completeSession(id));
    }

    /**
     * Generate or regenerate OTP code for a session.
     * URL: POST http://localhost:8080/api/v1/sessions/{id}/otp
     */
    @PostMapping("/{id}/otp")
    public ResponseEntity<Map<String, String>> generateSessionOtp(@PathVariable Long id) {
        String otp = sessionService.generateSessionOtp(id);
        return ResponseEntity.ok(Map.of("otp", otp, "message", "Session OTP generated/regenerated. Check backend console."));
    }

    /**
     * Verify OTP and complete the session. (Named endpoint)
     * URL: POST http://localhost:8080/api/v1/sessions/verify-otp
     * Body: { "sessionId": 1, "userId": 2, "inputOtp": "123456" }
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<Session> verifyOtpFlat(@RequestBody Map<String, Object> request) {
        Long sessionId = Long.valueOf(request.get("sessionId").toString());
        String inputOtp = request.get("inputOtp").toString();
        Long userId = null;
        if (request.containsKey("userId")) {
            userId = Long.valueOf(request.get("userId").toString());
        } else if (request.containsKey("teacherId")) {
            userId = Long.valueOf(request.get("teacherId").toString());
        }
        Session session = sessionService.verifyAndCompleteSession(sessionId, inputOtp, userId);
        return ResponseEntity.ok(session);
    }

    /**
     * Request a P2P teaching session.
     * URL: POST http://localhost:8080/api/v1/sessions/request
     */
    @PostMapping("/request")
    public ResponseEntity<Session> requestSession(@RequestBody Map<String, Object> request) {
        Long learnerId = Long.valueOf(request.get("learnerId").toString());
        Long skillId = Long.valueOf(request.get("skillId").toString());
        String description = request.getOrDefault("description", "").toString();

        Session session = sessionService.requestSession(learnerId, skillId, description);
        return new ResponseEntity<>(session, HttpStatus.CREATED);
    }

    /**
     * Confirm a session request.
     * URL: POST http://localhost:8080/api/v1/sessions/{id}/confirm
     */
    @PostMapping("/{id}/confirm")
    public ResponseEntity<Session> confirmSession(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        LocalDateTime scheduledAt = LocalDateTime.parse(request.get("scheduledAt").toString());
        String meetingLink = request.getOrDefault("meetingLink", "").toString();

        Session session = sessionService.confirmSession(id, scheduledAt, meetingLink);
        return ResponseEntity.ok(session);
    }

    /**
     * Dispute a session.
     * URL: POST http://localhost:8080/api/v1/sessions/{id}/dispute
     */
    @PostMapping("/{id}/dispute")
    public ResponseEntity<Session> disputeSession(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        String reason = request.getOrDefault("reason", "No reason provided").toString();

        Session session = sessionService.disputeSession(id, userId, reason);
        return ResponseEntity.ok(session);
    }

    /**
     * Resolve dispute by releasing coins.
     * URL: POST http://localhost:8080/api/v1/sessions/{id}/resolve/release
     */
    @PostMapping("/{id}/resolve/release")
    public ResponseEntity<Session> resolveDisputeRelease(@PathVariable Long id) {
        Session session = sessionService.resolveDisputeRelease(id);
        return ResponseEntity.ok(session);
    }

    /**
     * Resolve dispute by refunding coins.
     * URL: POST http://localhost:8080/api/v1/sessions/{id}/resolve/refund
     */
    @PostMapping("/{id}/resolve/refund")
    public ResponseEntity<Session> resolveDisputeRefund(@PathVariable Long id) {
        Session session = sessionService.resolveDisputeRefund(id);
        return ResponseEntity.ok(session);
    }

    /**
     * Get Zoom past meeting attendance metrics for a session.
     * URL: GET http://localhost:8080/api/v1/sessions/{id}/zoom-attendance
     */
    @GetMapping("/{id}/zoom-attendance")
    public ResponseEntity<ZoomAttendanceDTO> getZoomAttendance(@PathVariable Long id) {
        Session session = sessionService.getSessionById(id);
        ZoomAttendanceDTO attendance = zoomService.getPastMeetingAttendance(
            session.getMeetingLink(), 
            session.getDisputeReason(),
            session.getScheduledAt(),
            session.getDurationMinutes()
        );
        return ResponseEntity.ok(attendance);
    }
}
