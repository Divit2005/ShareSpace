package project.ShareSpace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.entity.enums.LendingType;

import java.math.BigDecimal;

@Data
public class ItemRequest {

    @NotBlank(message = "Item name is required")
    private String itemName;

    private String itemPhoto;

    @NotNull(message = "Owner ID is required")
    private Long ownerId;

    @NotNull(message = "Category is required")
    private ItemCategory category;

    @NotNull(message = "Lending type is required")
    private LendingType lendingType;

    private BigDecimal price;

    private ItemStatus status;
}