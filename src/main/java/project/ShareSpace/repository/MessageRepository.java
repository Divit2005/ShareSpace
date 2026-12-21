package project.ShareSpace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import project.ShareSpace.entity.Message;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("""
        SELECT m FROM Message m
        WHERE m.item.itemId = :itemId
          AND ((m.sender.id = :user1Id AND m.receiver.id = :user2Id)
            OR (m.sender.id = :user2Id AND m.receiver.id = :user1Id))
        ORDER BY m.sentAt ASC
        """)
    List<Message> findConversation(
            @Param("itemId") Long itemId,
            @Param("user1Id") Long user1Id,
            @Param("user2Id") Long user2Id
    );

    List<Message> findBySenderIdOrReceiverIdOrderBySentAtDesc(Long senderId, Long receiverId);
}