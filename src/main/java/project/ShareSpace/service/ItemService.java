package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import project.ShareSpace.dto.ItemRequest;
import project.ShareSpace.dto.ItemResponse;
import project.ShareSpace.entity.Item;
import project.ShareSpace.entity.User;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.entity.enums.LendingType;
import project.ShareSpace.repository.ItemRepository;
import project.ShareSpace.repository.UserRepository;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final ImageUploadService imageUploadService;

    public ItemResponse createItem(
            String itemName,
            Long ownerId,
            ItemCategory category,
            LendingType lendingType,
            BigDecimal price,
            ItemStatus status,
            MultipartFile image
    ) throws IOException {
        if (itemName == null || itemName.isBlank()) {
            throw new IllegalArgumentException("Item name is required");
        }
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new IllegalArgumentException("Owner not found"));
        if (lendingType == LendingType.PAID &&
                (price == null || price.compareTo(BigDecimal.ZERO) <= 0)) {
            throw new IllegalArgumentException("Price must be greater than 0 for paid items");
        }
        Item item = Item.builder()
                .itemName(itemName.trim())
                .owner(owner)
                .category(category)
                .lendingType(lendingType)
                .price(lendingType == LendingType.FREE ? BigDecimal.ZERO : price)
                .status(status != null ? status : ItemStatus.AVAILABLE)
                .build();
        if (image != null && !image.isEmpty()) {
            Map<String, Object> result = imageUploadService.uploadImage(image);
            item.setItemPhoto(result.get("secure_url").toString());
            item.setImagePublicId(result.get("public_id").toString());
        }
        return toResponse(itemRepository.save(item));
    }

    public List<ItemResponse> getAvailableItems(ItemCategory category, String search, Long collegeId) {
        List<Item> items;
        if (search != null && !search.isBlank()) {
            items = itemRepository.findByItemNameContainingIgnoreCaseAndStatus(search.trim(), ItemStatus.AVAILABLE);
        } else if (category != null) {
            items = itemRepository.findByCategoryAndStatus(category, ItemStatus.AVAILABLE);
        } else if (collegeId != null) {
            items = itemRepository.findByOwnerCollegeIdAndStatus(collegeId, ItemStatus.AVAILABLE);
        } else {
            items = itemRepository.findByStatus(ItemStatus.AVAILABLE);
        }
        return items.stream().map(this::toResponse).toList();
    }

    public ItemResponse getItemById(Long itemId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));
        return toResponse(item);
    }

    public List<ItemResponse> getItemsByOwner(Long ownerId) {
        return itemRepository.findByOwnerId(ownerId).stream()
                .map(this::toResponse)
                .toList();
    }

    public ItemResponse updateItem(Long itemId, ItemRequest request) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));

        item.setItemName(request.getItemName());
        item.setItemPhoto(request.getItemPhoto());
        item.setCategory(request.getCategory());
        item.setLendingType(request.getLendingType());
        item.setPrice(request.getLendingType() == LendingType.FREE ? BigDecimal.ZERO : request.getPrice());
        if (request.getStatus() != null) {
            item.setStatus(request.getStatus());
        }

        return toResponse(itemRepository.save(item));
    }

    public ItemResponse updateStatus(Long itemId, ItemStatus status) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));
        item.setStatus(status);
        return toResponse(itemRepository.save(item));
    }

    public void deleteItem(Long itemId) {
        if (!itemRepository.existsById(itemId)) {
            throw new IllegalArgumentException("Item not found");
        }
        itemRepository.deleteById(itemId);
    }

    private ItemResponse toResponse(Item item) {
        User owner = item.getOwner();
        return ItemResponse.builder()
                .itemId(item.getItemId())
                .itemName(item.getItemName())
                .itemPhoto(item.getItemPhoto())
                .ownerId(owner.getId())
                .ownerName(owner.getName())
                .ownerDepartment(owner.getDepartment())
                .ownerYearOfStudy(owner.getYearOfStudy())
                .collegeId(owner.getCollege().getId())
                .category(item.getCategory())
                .lendingType(item.getLendingType())
                .price(item.getPrice())
                .status(item.getStatus())
                .build();
    }
}