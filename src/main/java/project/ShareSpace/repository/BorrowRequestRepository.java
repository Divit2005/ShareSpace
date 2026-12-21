package project.ShareSpace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import project.ShareSpace.entity.BorrowRequest;
import project.ShareSpace.entity.enums.BorrowStatus;

import java.util.List;

public interface BorrowRequestRepository extends JpaRepository<BorrowRequest, Long> {
    List<BorrowRequest> findByBorrowerId(Long borrowerId);
    List<BorrowRequest> findByLenderId(Long lenderId);
    List<BorrowRequest> findByBorrowerIdAndStatus(Long borrowerId, BorrowStatus status);
    List<BorrowRequest> findByLenderIdAndStatus(Long lenderId, BorrowStatus status);
    List<BorrowRequest> findByItemItemIdAndStatus(Long itemId, BorrowStatus status);
    boolean existsByItemItemIdAndBorrowerIdAndStatus(Long itemId, Long borrowerId, BorrowStatus status);
}