package com.example.viva.service;

import com.example.viva.dto.ChatUserDTO;
import com.example.viva.dto.InboxResponseDTO;
import com.example.viva.dto.MessageResponseDTO;
import com.example.viva.dto.SendMessageRequestDTO;
import com.example.viva.entity.Message;
import com.example.viva.entity.User;
import com.example.viva.repository.MessageRepository;
import com.example.viva.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MessageService {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get all users in the system for chat starting.
     */
    @Transactional(readOnly = true)
    public List<ChatUserDTO> getChatUsers() {
        return userRepository.findAll().stream()
                .map(u -> new ChatUserDTO(u.getId(), u.getUsername(), u.getEmail(), u.getProfileImageUrl()))
                .collect(Collectors.toList());
    }

    /**
     * Send a private message.
     */
    @Transactional
    public MessageResponseDTO sendMessage(SendMessageRequestDTO dto) {
        User sender = userRepository.findById(dto.getSenderId())
                .orElseThrow(() -> new IllegalArgumentException("Sender not found with ID: " + dto.getSenderId()));
        User receiver = userRepository.findById(dto.getReceiverId())
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found with ID: " + dto.getReceiverId()));

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setMessageText(dto.getMessageText());
        message.setRead(false);

        Message savedMessage = messageRepository.save(message);

        return mapToResponseDTO(savedMessage);
    }

    /**
     * Fetch the complete chronological chat history between two specific users.
     * Marks messages received by user1 (if they were sent by user2) as read.
     */
    @Transactional
    public List<MessageResponseDTO> getChatHistory(Long user1, Long user2) {
        List<Message> messages = messageRepository.findChatHistory(user1, user2);

        // Mark received messages as read
        boolean updated = false;
        for (Message msg : messages) {
            // If the message was received by user1 (or user2) and is unread, mark it as read.
            // In a typical UI, the active viewer (fetching the history) is the recipient of these unread messages.
            if (!msg.isRead()) {
                msg.setRead(true);
                updated = true;
            }
        }
        if (updated) {
            messageRepository.saveAll(messages);
        }

        return messages.stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    /**
     * Fetch a list of recent conversations/chat partners for the logged-in user to populate the inbox.
     */
    @Transactional(readOnly = true)
    public List<InboxResponseDTO> getInbox(Long userId) {
        List<Message> messages = messageRepository.findBySenderIdOrReceiverIdOrderBySentAtDesc(userId, userId);

        // Group by other user ID to keep only the latest message per conversation
        Map<Long, Message> latestMessagesMap = new LinkedHashMap<>();
        for (Message msg : messages) {
            User otherUser = msg.getSender().getId().equals(userId) ? msg.getReceiver() : msg.getSender();
            if (!latestMessagesMap.containsKey(otherUser.getId())) {
                latestMessagesMap.put(otherUser.getId(), msg);
            }
        }

        List<InboxResponseDTO> inboxList = new ArrayList<>();
        for (Map.Entry<Long, Message> entry : latestMessagesMap.entrySet()) {
            Message msg = entry.getValue();
            User otherUser = msg.getSender().getId().equals(userId) ? msg.getReceiver() : msg.getSender();

            InboxResponseDTO dto = new InboxResponseDTO();
            dto.setUserId(otherUser.getId());
            dto.setUsername(otherUser.getUsername());
            dto.setEmail(otherUser.getEmail());
            dto.setProfileImageUrl(otherUser.getProfileImageUrl());
            dto.setLastMessageText(msg.getMessageText());
            dto.setLastMessageTime(msg.getSentAt());
            
            // If sender is current user, then we read it (since we sent it).
            // If sender is other user, use isRead state.
            if (msg.getSender().getId().equals(userId)) {
                dto.setRead(true);
            } else {
                dto.setRead(msg.isRead());
            }

            inboxList.add(dto);
        }

        return inboxList;
    }

    private MessageResponseDTO mapToResponseDTO(Message msg) {
        MessageResponseDTO response = new MessageResponseDTO();
        response.setId(msg.getId());
        response.setSenderId(msg.getSender().getId());
        response.setSenderUsername(msg.getSender().getUsername());
        response.setReceiverId(msg.getReceiver().getId());
        response.setReceiverUsername(msg.getReceiver().getUsername());
        response.setMessageText(msg.getMessageText());
        response.setSentAt(msg.getSentAt());
        response.setRead(msg.isRead());
        return response;
    }
}
