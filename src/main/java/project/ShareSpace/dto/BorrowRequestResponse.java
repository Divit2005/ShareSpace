package project.ShareSpace.dto;

import lombok.Builder;
import lombok.Data;
import project.ShareSpace.entity.enums.BorrowStatus;

import java.time.LocalDate;

@Data
@Builder
public class BorrowRequestResponse {
    private Long id;
    private Long itemId;
    private String itemName;
    private String itemPhoto;
    private Long borrowerId;
    private String borrowerName;
    private Long lenderId;
    private String lenderName;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate returnDate;
    private BorrowStatus status;
}