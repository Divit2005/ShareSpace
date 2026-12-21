package project.ShareSpace.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import project.ShareSpace.dto.ItemRequest;
import project.ShareSpace.dto.ItemResponse;
import project.ShareSpace.entity.Item;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.entity.enums.LendingType;
import project.ShareSpace.service.ItemService;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ItemResponse> createItem(
            @RequestParam String itemName,
            @RequestParam Long ownerId,
            @RequestParam ItemCategory category,
            @RequestParam LendingType lendingType,
            @RequestParam(required = false) BigDecimal price,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) MultipartFile image
    ) throws IOException {
        ItemResponse created = itemService.createItem(
                itemName, ownerId, category, lendingType, price, status, image
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<ItemResponse>> getItems(
            @RequestParam(required = false) ItemCategory category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long collegeId) {
        return ResponseEntity.ok(itemService.getAvailableItems(category, search, collegeId));
    }

    @GetMapping("/{itemId}")
    public ResponseEntity<ItemResponse> getItemById(@PathVariable Long itemId) {
        return ResponseEntity.ok(itemService.getItemById(itemId));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<ItemResponse>> getItemsByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(itemService.getItemsByOwner(ownerId));
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<ItemResponse> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody ItemRequest request) {
        return ResponseEntity.ok(itemService.updateItem(itemId, request));
    }

    @PatchMapping("/{itemId}/status")
    public ResponseEntity<ItemResponse> updateStatus(
            @PathVariable Long itemId,
            @RequestParam ItemStatus status) {
        return ResponseEntity.ok(itemService.updateStatus(itemId, status));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long itemId) {
        itemService.deleteItem(itemId);
        return ResponseEntity.noContent().build();
    }
}
