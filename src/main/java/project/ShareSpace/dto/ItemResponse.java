package project.ShareSpace.dto;

import lombok.Builder;
import lombok.Data;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.entity.enums.LendingType;

import java.math.BigDecimal;

@Data
@Builder
public class ItemResponse {
    private Long itemId;
    private String itemName;
    private String itemPhoto;
    private Long ownerId;
    private String ownerName;
    private String ownerDepartment;
    private Integer ownerYearOfStudy;
    private Long collegeId;
    private ItemCategory category;
    private LendingType lendingType;
    private BigDecimal price;
    private ItemStatus status;
}