package project.ShareSpace.entity;

import jakarta.persistence.*;
import lombok.*;
import project.ShareSpace.entity.enums.ItemCategory;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.entity.enums.LendingType;

import java.math.BigDecimal;

@Entity
@Table(name = "items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long itemId;

    @Column(nullable = false)
    private String itemName;

    @Column(length = 500)
    private String itemPhoto;

    private String imagePublicId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ItemCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LendingType lendingType;

    // Optional: used when lendingType == PAID (e.g. ₹50/week)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ItemStatus status = ItemStatus.AVAILABLE;
}