package project.ShareSpace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import project.ShareSpace.entity.Item;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByOwnerId(Long ownerId);
    List<Item> findByStatus(ItemStatus status);
    List<Item> findByCategoryAndStatus(ItemCategory category, ItemStatus status);
    List<Item> findByOwnerCollegeIdAndStatus(Long collegeId, ItemStatus status);
    List<Item> findByItemNameContainingIgnoreCaseAndStatus(String keyword, ItemStatus status);
}