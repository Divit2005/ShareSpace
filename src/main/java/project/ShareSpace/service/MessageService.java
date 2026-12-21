package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import project.ShareSpace.dto.MessageRequest;
import project.ShareSpace.dto.MessageResponse;
import project.ShareSpace.entity.Item;
import project.ShareSpace.entity.Message;
import project.ShareSpace.entity.User;
import project.ShareSpace.repository.ItemRepository;
import project.ShareSpace.repository.MessageRepository;
import project.ShareSpace.repository.UserRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ItemRepository itemRepository;

    public MessageResponse sendMessage(MessageRequest request) {
        if (request.getSenderId().equals(request.getReceiverId())) {
            throw new IllegalArgumentException("You cannot send a message to yourself");
        }

        User sender = userRepository.findById(request.getSenderId())
                .orElseThrow(() -> new IllegalArgumentException("Sender not found"));

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found"));

        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .item(item)
                .content(request.getContent().trim())
                .build();

        return toResponse(messageRepository.save(message));
    }

    public List<MessageResponse> getConversation(Long itemId, Long user1Id, Long user2Id) {
        return messageRepository.findConversation(itemId, user1Id, user2Id).stream()
                .map(this::toResponse)
                .toList();
    }

    // Returns the latest message for each (item, otherUser) conversation for the Messages sidebar
    public List<MessageResponse> getInbox(Long userId) {
        List<Message> allMessages = messageRepository
                .findBySenderIdOrReceiverIdOrderBySentAtDesc(userId, userId);

        Map<String, MessageResponse> latestByThread = new LinkedHashMap<>();
        for (Message msg : allMessages) {
            Long otherUserId = msg.getSender().getId().equals(userId)
                    ? msg.getReceiver().getId()
                    : msg.getSender().getId();
            String threadKey = msg.getItem().getItemId() + "-" + otherUserId;
            latestByThread.putIfAbsent(threadKey, toResponse(msg));
        }
        return new ArrayList<>(latestByThread.values());
    }

    private MessageResponse toResponse(Message m) {
        return MessageResponse.builder()
                .id(m.getId())
                .senderId(m.getSender().getId())
                .senderName(m.getSender().getName())
                .receiverId(m.getReceiver().getId())
                .receiverName(m.getReceiver().getName())
                .itemId(m.getItem().getItemId())
                .itemName(m.getItem().getItemName())
                .content(m.getContent())
                .sentAt(m.getSentAt())
                .build();
    }
}