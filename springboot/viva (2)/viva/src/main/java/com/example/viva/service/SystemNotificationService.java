package com.example.viva.service;

import com.example.viva.dto.SystemNotificationResponseDTO;
import com.example.viva.entity.NotificationType;
import com.example.viva.entity.SystemNotification;
import com.example.viva.entity.User;
import com.example.viva.repository.SystemNotificationRepository;
import com.example.viva.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SystemNotificationService {

    @Autowired
    private SystemNotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<SystemNotificationResponseDTO> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public boolean markAsRead(Long notificationId) {
        return notificationRepository.findById(notificationId).map(n -> {
            n.setRead(true);
            notificationRepository.save(n);
            return true;
        }).orElse(false);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<SystemNotification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        for (SystemNotification n : unread) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    @Transactional
    public SystemNotification createNotification(User user, String title, String message, NotificationType type) {
        SystemNotification notification = new SystemNotification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    @Transactional
    public SystemNotification createNotification(Long userId, String title, String message, NotificationType type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
        return createNotification(user, title, message, type);
    }

    private SystemNotificationResponseDTO convertToDTO(SystemNotification notification) {
        return new SystemNotificationResponseDTO(
                notification.getId(),
                notification.getUser().getId(),
                notification.getMessage(),
                notification.getTitle(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
