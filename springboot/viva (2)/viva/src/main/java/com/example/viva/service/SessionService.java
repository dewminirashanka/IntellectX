package com.example.viva.service;

import com.example.viva.entity.Session;
import com.example.viva.entity.SessionParticipant;
import com.example.viva.entity.Skill;
import com.example.viva.entity.User;
import com.example.viva.entity.Wallet;
import com.example.viva.entity.CoinTransaction;
import com.example.viva.entity.CoinTransactionType;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.exception.InsufficientCreditsException;
import com.example.viva.repository.SessionParticipantRepository;
import com.example.viva.repository.SessionRepository;
import com.example.viva.repository.SkillRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.repository.WalletRepository;
import com.example.viva.repository.CoinTransactionRepository;
import com.example.viva.repository.CoinTransactionRepository;
import com.example.viva.entity.NotificationType;
import com.example.viva.service.WalletService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class SessionService {

    @Autowired
    private SessionRepository sessionRepository;

    @Autowired
    private SessionParticipantRepository participantRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private CoinTransactionRepository coinTransactionRepository;

    @Autowired
    private SystemNotificationService notificationService;

    @Autowired
    private WalletService walletService;

    /**
     * Create a new teaching session.
     */
    @Transactional
    public Session createSession(Long hostId, Long skillId, String title,
                                  String description, LocalDateTime scheduledAt,
                                  int durationMinutes, int maxParticipants, String meetingLink) {
        User host = userRepository.findById(hostId)
                .orElseThrow(() -> new ResourceNotFoundException("Host user not found: " + hostId));
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found: " + skillId));

        Session session = new Session();
        session.setHost(host);
        session.setSkill(skill);
        session.setTitle(title);
        session.setDescription(description);
        session.setScheduledAt(scheduledAt);
        session.setDurationMinutes(durationMinutes);
        session.setMaxParticipants(maxParticipants);
        session.setMeetingLink(meetingLink);
        session.setStatus("SCHEDULED");

        // Generate a default session OTP for the session upon creation
        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        session.setSessionOtp(otpCode);

        Session savedSession = sessionRepository.save(session);

        // Print to console (mock OTP delivery)
        System.out.println("============================================");
        System.out.println("  [MOCK SESSION OTP GENERATED] Session ID: " + savedSession.getId());
        System.out.println("  [MOCK SESSION OTP GENERATED] Title: " + savedSession.getTitle());
        System.out.println("  [MOCK SESSION OTP GENERATED] Code: " + otpCode);
        System.out.println("============================================");

        return savedSession;
    }

    @Transactional(readOnly = true)
    public List<Session> getUpcomingSessions() {
        List<Session> upcoming = sessionRepository.findByStatus("SCHEDULED");
        List<Session> notFullSessions = new java.util.ArrayList<>();
        for (Session session : upcoming) {
            if (participantRepository.countBySessionId(session.getId()) < session.getMaxParticipants()) {
                notFullSessions.add(session);
            }
        }
        return notFullSessions;
    }

    /**
     * Get sessions hosted by a specific user.
     */
    @Transactional(readOnly = true)
    public List<Session> getSessionsByHost(Long hostId) {
        return sessionRepository.findByHostId(hostId);
    }

    /**
     * Get all sessions where the user is either the Teacher (host) or Learner (participant).
     * Used for the Exchange Session module to show the user's complete session history.
     */
    @Transactional(readOnly = true)
    public List<Session> getSessionsByUserId(Long userId) {
        return sessionRepository.findAllSessionsByUserId(userId);
    }

    /**
     * Get a session by ID.
     */
    @Transactional(readOnly = true)
    public Session getSessionById(Long sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));
    }

    /**
     * Join a session as a participant.
     */
    @Transactional
    public SessionParticipant joinSession(Long sessionId, Long userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        // Check if already registered
        if (participantRepository.existsBySessionIdAndUserId(sessionId, userId)) {
            throw new IllegalArgumentException("User is already registered for this session.");
        }

        // Check if session is full
        long currentCount = participantRepository.countBySessionId(sessionId);
        if (currentCount >= session.getMaxParticipants()) {
            throw new IllegalArgumentException("Session is full. Max participants: " + session.getMaxParticipants());
        }

        SessionParticipant participant = new SessionParticipant();
        participant.setSession(session);
        participant.setUser(user);
        participant.setStatus("REGISTERED");

        SessionParticipant savedParticipant = participantRepository.save(participant);

        try {
            notificationService.createNotification(
                session.getHost(),
                "Peer Joined Your Session",
                user.getUsername() + " joined your session: " + session.getTitle(),
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating join session notification: " + e.getMessage());
        }

        return savedParticipant;
    }

    /**
     * Get participants for a session.
     */
    @Transactional(readOnly = true)
    public List<SessionParticipant> getParticipants(Long sessionId) {
        return participantRepository.findBySessionId(sessionId);
    }

    /**
     * Complete a session.
     */
    @Transactional
    public Session completeSession(Long sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));
        session.setStatus("COMPLETED");
        return sessionRepository.save(session);
    }

    /**
     * Generate / regenerate OTP for a session.
     */
    @Transactional
    public String generateSessionOtp(Long sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        session.setSessionOtp(otpCode);
        sessionRepository.save(session);

        System.out.println("============================================");
        System.out.println("  [MOCK SESSION OTP REGENERATED] Session: " + session.getTitle());
        System.out.println("  [MOCK SESSION OTP REGENERATED] Code: " + otpCode);
        System.out.println("============================================");

        return otpCode;
    }

    /**
     * Verify OTP and complete the session.
     * Deducts 1 coin from Learner's locked balance, adds 1 coin to Teacher's active balance.
     */
    @Transactional
    public Session verifyAndCompleteSession(Long sessionId, String inputOtp, Long userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        if (!session.getStatus().equals("CONFIRMED") && !session.getStatus().equals("ONGOING")) {
            throw new IllegalStateException("Session is not in CONFIRMED status.");
        }

        if (session.getSessionOtp() == null || !session.getSessionOtp().equals(inputOtp)) {
            throw new IllegalArgumentException("Invalid session OTP.");
        }

        // Fetch participants (Learner)
        List<SessionParticipant> participants = participantRepository.findBySessionId(sessionId);
        if (participants.isEmpty()) {
            throw new ResourceNotFoundException("No learner registered for this session.");
        }

        // Get the first participant as the learner
        User learner = participants.get(0).getUser();
        User teacher = session.getHost();

        // Check if the user verifying is the learner
        if (!learner.getId().equals(userId)) {
            throw new IllegalArgumentException("Only the registered learner can complete this session.");
        }

        // Fetch wallets
        Wallet learnerWallet = walletRepository.findByUserId(learner.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner wallet not found for user: " + learner.getId()));
        Wallet teacherWallet = walletRepository.findByUserId(teacher.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Teacher wallet not found for user: " + teacher.getId()));

        if (learnerWallet.getLockedCoins() < 1.0) {
            throw new IllegalStateException("Learner does not have enough locked coins to complete this session.");
        }

        // Deduct 1 coin from Learner's locked balance, add 1 coin to Teacher's active balance
        learnerWallet.setLockedCoins(learnerWallet.getLockedCoins() - 1.0);
        learnerWallet.setTotalSpent(learnerWallet.getTotalSpent() + 1.0);

        teacherWallet.setBalanceCoins(teacherWallet.getBalanceCoins() + 1.0);
        teacherWallet.setTotalEarned(teacherWallet.getTotalEarned() + 1.0);

        walletRepository.save(learnerWallet);
        walletRepository.save(teacherWallet);

        // Save CoinTransaction
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(learnerWallet);
        transaction.setToWallet(teacherWallet);
        transaction.setAmount(1.0);
        transaction.setType(CoinTransactionType.BARTER_REWARD);
        coinTransactionRepository.save(transaction);

        // Update session status and participant status
        session.setStatus("COMPLETED");
        
        // Update participant statuses to ATTENDED
        for (SessionParticipant participant : participants) {
            participant.setStatus("ATTENDED");
            participantRepository.save(participant);
        }

        Session completedSession = sessionRepository.save(session);

        try {
            notificationService.createNotification(
                teacher,
                "Peer Session Successful",
                "Session '" + session.getTitle() + "' was successful! You earned 1.0 Coin.",
                NotificationType.SESSION
            );
            notificationService.createNotification(
                learner,
                "Peer Session Successful",
                "Session '" + session.getTitle() + "' was successful! 1.0 Coin was debited from your wallet.",
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating verify/complete session notifications: " + e.getMessage());
        }

        return completedSession;
    }

    /**
     * Request a P2P session from a skill.
     */
    @Transactional
    public Session requestSession(Long learnerId, Long skillId, String description) {
        User learner = userRepository.findById(learnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Learner user not found: " + learnerId));
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found: " + skillId));
        User host = skill.getUser();
        if (host == null) {
            throw new ResourceNotFoundException("Skill host user not found.");
        }

        // Check learner wallet balance
        Wallet learnerWallet = walletRepository.findByUserId(learnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Learner wallet not found."));
        if (learnerWallet.getBalanceCoins() < 1.0) {
            throw new InsufficientCreditsException("You do not have enough coins to request this session. 1.0 Coin required.");
        }

        Session session = new Session();
        session.setHost(host);
        session.setSkill(skill);
        session.setTitle("Session Request: " + skill.getName());
        session.setDescription(description);
        session.setScheduledAt(LocalDateTime.now()); // placeholder
        session.setDurationMinutes(60);
        session.setMaxParticipants(1);
        session.setMeetingLink("");
        session.setStatus("PENDING");

        Session savedSession = sessionRepository.save(session);

        SessionParticipant participant = new SessionParticipant();
        participant.setSession(savedSession);
        participant.setUser(learner);
        participant.setStatus("REGISTERED");
        participantRepository.save(participant);

        try {
            notificationService.createNotification(
                host,
                "New Session Request",
                learner.getUsername() + " requested a session for your skill: " + skill.getName(),
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating request session notification: " + e.getMessage());
        }

        return savedSession;
    }

    /**
     * Confirm a session request.
     */
    @Transactional
    public Session confirmSession(Long sessionId, LocalDateTime scheduledAt, String meetingLink) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        if (!"PENDING".equals(session.getStatus())) {
            throw new IllegalStateException("Session is not in PENDING status.");
        }

        // Find learner (participant)
        List<SessionParticipant> participants = participantRepository.findBySessionId(sessionId);
        if (participants.isEmpty()) {
            throw new ResourceNotFoundException("No learner registered for this session.");
        }
        User learner = participants.get(0).getUser();

        // Lock credits (holds 1.0 coin)
        walletService.lockCredits(learner.getId(), 1.0);

        // Update session details
        session.setScheduledAt(scheduledAt);
        session.setMeetingLink(meetingLink);
        session.setStatus("CONFIRMED");

        // Generate secret OTP for Teacher
        String otpCode = String.format("%06d", new Random().nextInt(1000000));
        session.setSessionOtp(otpCode);

        Session savedSession = sessionRepository.save(session);

        // Print mock OTP delivery
        System.out.println("============================================");
        System.out.println("  [MOCK SESSION OTP GENERATED] Session ID: " + savedSession.getId());
        System.out.println("  [MOCK SESSION OTP GENERATED] Teacher: " + savedSession.getHost().getUsername());
        System.out.println("  [MOCK SESSION OTP GENERATED] Learner: " + learner.getUsername());
        System.out.println("  [MOCK SESSION OTP GENERATED] Code: " + otpCode);
        System.out.println("============================================");

        try {
            notificationService.createNotification(
                learner,
                "Session Request Confirmed",
                "Your session request '" + session.getTitle() + "' has been confirmed by " + session.getHost().getUsername() + ".",
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating confirm session notification: " + e.getMessage());
        }

        return savedSession;
    }

    /**
     * Dispute a session.
     */
    @Transactional
    public Session disputeSession(Long sessionId, Long userId, String reason) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        if (!"CONFIRMED".equals(session.getStatus()) && !"ONGOING".equals(session.getStatus())) {
            throw new IllegalStateException("Only confirmed or ongoing sessions can be disputed.");
        }

        session.setStatus("DISPUTED");
        session.setDisputeReason(reason);
        Session savedSession = sessionRepository.save(session);

        // Find learner
        List<SessionParticipant> participants = participantRepository.findBySessionId(sessionId);
        User learner = null;
        if (!participants.isEmpty()) {
            learner = participants.get(0).getUser();
        }

        User host = session.getHost();
        User disputer = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        System.out.println("============================================");
        System.out.println("  [DISPUTE REPORTED TO ADMIN] Session ID: " + sessionId);
        System.out.println("  Disputer: " + disputer.getUsername());
        System.out.println("  Reason: " + reason);
        System.out.println("  Session status frozen. Coins will remain locked.");
        System.out.println("============================================");

        try {
            if (learner != null) {
                notificationService.createNotification(
                    learner,
                    "Session Disputed",
                    "Session '" + session.getTitle() + "' was disputed. System coins are frozen pending admin review.",
                    NotificationType.SESSION
                );
            }
            notificationService.createNotification(
                host,
                "Session Disputed",
                "Session '" + session.getTitle() + "' was disputed by a participant. Coins are frozen pending admin review.",
                NotificationType.SESSION
            );
            
            // Notify Admin
            User admin = userRepository.findByUsername("admin").orElse(null);
            if (admin != null) {
                String disputerRole = "Learner";
                if (userId.equals(host.getId())) {
                    disputerRole = "Teacher";
                } else if (learner != null && userId.equals(learner.getId())) {
                    disputerRole = "Learner";
                }
                
                String adminMsg = "Coins Frozen: Session '" + session.getTitle() + 
                                  "' was disputed by the " + disputerRole + 
                                  " (" + disputer.getUsername() + "). Reason: " + reason;

                notificationService.createNotification(
                    admin,
                    "Session Frozen & Disputed",
                    adminMsg,
                    NotificationType.SESSION
                );
            }
        } catch (Exception e) {
            System.err.println("Error generating dispute session notifications: " + e.getMessage());
        }

        return savedSession;
    }

    /**
     * Resolve dispute by releasing the escrow coins to the teacher.
     */
    @Transactional
    public Session resolveDisputeRelease(Long sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));
        if (!"DISPUTED".equals(session.getStatus())) {
            throw new IllegalStateException("Session is not in DISPUTED status.");
        }

        List<SessionParticipant> participants = participantRepository.findBySessionId(sessionId);
        if (participants.isEmpty()) {
            throw new ResourceNotFoundException("No learner registered for this session.");
        }
        User learner = participants.get(0).getUser();
        User teacher = session.getHost();

        Wallet learnerWallet = walletRepository.findByUserId(learner.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner wallet not found."));
        Wallet teacherWallet = walletRepository.findByUserId(teacher.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Teacher wallet not found."));

        if (learnerWallet.getLockedCoins() < 1.0) {
            throw new IllegalStateException("Learner does not have enough locked coins to release.");
        }

        // Release the 1.0 coin from learner escrow to teacher balance
        learnerWallet.setLockedCoins(learnerWallet.getLockedCoins() - 1.0);
        learnerWallet.setTotalSpent(learnerWallet.getTotalSpent() + 1.0);

        teacherWallet.setBalanceCoins(teacherWallet.getBalanceCoins() + 1.0);
        teacherWallet.setTotalEarned(teacherWallet.getTotalEarned() + 1.0);

        walletRepository.save(learnerWallet);
        walletRepository.save(teacherWallet);

        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(learnerWallet);
        transaction.setToWallet(teacherWallet);
        transaction.setAmount(1.0);
        transaction.setType(CoinTransactionType.BARTER_REWARD);
        coinTransactionRepository.save(transaction);

        session.setStatus("COMPLETED");
        Session resolvedSession = sessionRepository.save(session);

        try {
            notificationService.createNotification(
                teacher,
                "Dispute Resolved - Released",
                "Admin has resolved the dispute for session '" + session.getTitle() + "'. Escrow coins (1.0) have been released to you.",
                NotificationType.SESSION
            );
            notificationService.createNotification(
                learner,
                "Dispute Resolved - Released",
                "Admin has resolved the dispute for session '" + session.getTitle() + "'. Escrow coins (1.0) have been released to the teacher.",
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating resolution notifications: " + e.getMessage());
        }

        return resolvedSession;
    }

    /**
     * Resolve dispute by refunding the escrow coins to the learner.
     */
    @Transactional
    public Session resolveDisputeRefund(Long sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));
        if (!"DISPUTED".equals(session.getStatus())) {
            throw new IllegalStateException("Session is not in DISPUTED status.");
        }

        List<SessionParticipant> participants = participantRepository.findBySessionId(sessionId);
        if (participants.isEmpty()) {
            throw new ResourceNotFoundException("No learner registered for this session.");
        }
        User learner = participants.get(0).getUser();
        User teacher = session.getHost();

        Wallet learnerWallet = walletRepository.findByUserId(learner.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Learner wallet not found."));

        if (learnerWallet.getLockedCoins() < 1.0) {
            throw new IllegalStateException("Learner does not have enough locked coins to refund.");
        }

        // Return the 1.0 coin to the learner's active balance
        learnerWallet.setLockedCoins(learnerWallet.getLockedCoins() - 1.0);
        learnerWallet.setBalanceCoins(learnerWallet.getBalanceCoins() + 1.0);
        walletRepository.save(learnerWallet);

        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(null);
        transaction.setToWallet(learnerWallet);
        transaction.setAmount(1.0);
        transaction.setType(CoinTransactionType.DISPUTE_REFUND);
        coinTransactionRepository.save(transaction);

        session.setStatus("CANCELLED");
        Session resolvedSession = sessionRepository.save(session);

        try {
            notificationService.createNotification(
                teacher,
                "Dispute Resolved - Refunded",
                "Admin has resolved the dispute for session '" + session.getTitle() + "'. Coins were refunded to the learner.",
                NotificationType.SESSION
            );
            notificationService.createNotification(
                learner,
                "Dispute Resolved - Refunded",
                "Admin has resolved the dispute for session '" + session.getTitle() + "'. Escrow coins (1.0) have been refunded to you.",
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating resolution notifications: " + e.getMessage());
        }

        return resolvedSession;
    }
}
