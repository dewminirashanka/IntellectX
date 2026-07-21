package com.example.viva.repository;

import com.example.viva.entity.SystemNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SystemNotificationRepository extends JpaRepository<SystemNotification, Long> {
    List<SystemNotification> findByUserIdAndIsReadFalse(Long userId);
    List<SystemNotification> findByUserIdOrderByCreatedAtDesc(Long userId);
}