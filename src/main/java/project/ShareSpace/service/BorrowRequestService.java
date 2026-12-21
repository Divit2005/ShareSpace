package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import project.ShareSpace.dto.BorrowRequestDto;
import project.ShareSpace.dto.BorrowRequestResponse;
import project.ShareSpace.entity.BorrowRequest;
import project.ShareSpace.entity.Item;
import project.ShareSpace.entity.User;
import project.ShareSpace.entity.enums.BorrowStatus;
import project.ShareSpace.entity.enums.ItemStatus;
import project.ShareSpace.repository.BorrowRequestRepository;
import project.ShareSpace.repository.ItemRepository;
import project.ShareSpace.repository.UserRepository;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BorrowRequestService {

    private final BorrowRequestRepository borrowRequestRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    @Transactional
    public BorrowRequestResponse createRequest(BorrowRequestDto dto) {
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new IllegalArgumentException("Item not found"));

        if (item.getStatus() != ItemStatus.AVAILABLE) {
            throw new IllegalArgumentException("Item is currently unavailable");
        }

        User borrower = userRepository.findById(dto.getBorrowerId())
                .orElseThrow(() -> new IllegalArgumentException("Borrower not found"));

        User lender = item.getOwner();
        if (lender.getId().equals(borrower.getId())) {
            throw new IllegalArgumentException("You cannot borrow your own item");
        }

        if (borrowRequestRepository.existsByItemItemIdAndBorrowerIdAndStatus(
                item.getItemId(), borrower.getId(), BorrowStatus.PENDING)) {
            throw new IllegalArgumentException("You already have a pending request for this item");
        }

        BorrowRequest borrowRequest = BorrowRequest.builder()
                .item(item)
                .borrower(borrower)
                .lender(lender)
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .status(BorrowStatus.PENDING)
                .build();

        return toResponse(borrowRequestRepository.save(borrowRequest));
    }

    @Transactional
    public BorrowRequestResponse approveRequest(Long requestId, Long lenderId) {
        BorrowRequest request = getOrThrow(requestId);

        if (!request.getLender().getId().equals(lenderId)) {
            throw new IllegalArgumentException("Only the item owner can approve this request");
        }
        if (request.getStatus() != BorrowStatus.PENDING) {
            throw new IllegalArgumentException("Only pending requests can be approved");
        }

        Item item = request.getItem();
        if (item.getStatus() != ItemStatus.AVAILABLE) {
            throw new IllegalArgumentException("Item is no longer available");
        }

        request.setStatus(BorrowStatus.APPROVED);
        item.setStatus(ItemStatus.UNAVAILABLE);
        itemRepository.save(item);

        // Auto-reject any other pending requests for the same item
        List<BorrowRequest> otherPending = borrowRequestRepository
                .findByItemItemIdAndStatus(item.getItemId(), BorrowStatus.PENDING);
        for (BorrowRequest other : otherPending) {
            if (!other.getId().equals(request.getId())) {
                other.setStatus(BorrowStatus.REJECTED);
            }
        }
        borrowRequestRepository.saveAll(otherPending);

        return toResponse(borrowRequestRepository.save(request));
    }

    @Transactional
    public BorrowRequestResponse rejectRequest(Long requestId, Long lenderId) {
        BorrowRequest request = getOrThrow(requestId);

        if (!request.getLender().getId().equals(lenderId)) {
            throw new IllegalArgumentException("Only the item owner can reject this request");
        }
        if (request.getStatus() != BorrowStatus.PENDING) {
            throw new IllegalArgumentException("Only pending requests can be rejected");
        }

        request.setStatus(BorrowStatus.REJECTED);
        return toResponse(borrowRequestRepository.save(request));
    }

    @Transactional
    public BorrowRequestResponse cancelRequest(Long requestId, Long borrowerId) {
        BorrowRequest request = getOrThrow(requestId);

        if (!request.getBorrower().getId().equals(borrowerId)) {
            throw new IllegalArgumentException("Only the borrower can cancel this request");
        }
        if (request.getStatus() != BorrowStatus.PENDING) {
            throw new IllegalArgumentException("Only pending requests can be cancelled");
        }

        request.setStatus(BorrowStatus.CANCELLED);
        return toResponse(borrowRequestRepository.save(request));
    }

    @Transactional
    public BorrowRequestResponse markReturned(Long requestId, Long lenderId) {
        BorrowRequest request = getOrThrow(requestId);

        if (!request.getLender().getId().equals(lenderId)) {
            throw new IllegalArgumentException("Only the lender can confirm return");
        }
        if (request.getStatus() != BorrowStatus.APPROVED) {
            throw new IllegalArgumentException("Only approved requests can be marked as returned");
        }

        request.setStatus(BorrowStatus.RETURNED);
        request.setReturnDate(LocalDate.now());

        Item item = request.getItem();
        item.setStatus(ItemStatus.AVAILABLE);
        itemRepository.save(item);

        return toResponse(borrowRequestRepository.save(request));
    }

    public BorrowRequestResponse getRequestById(Long id) {
        return toResponse(getOrThrow(id));
    }

    public List<BorrowRequestResponse> getRequestsByBorrower(Long borrowerId, BorrowStatus status) {
        List<BorrowRequest> list = (status != null)
                ? borrowRequestRepository.findByBorrowerIdAndStatus(borrowerId, status)
                : borrowRequestRepository.findByBorrowerId(borrowerId);
        return list.stream().map(this::toResponse).toList();
    }

    public List<BorrowRequestResponse> getRequestsByLender(Long lenderId, BorrowStatus status) {
        List<BorrowRequest> list = (status != null)
                ? borrowRequestRepository.findByLenderIdAndStatus(lenderId, status)
                : borrowRequestRepository.findByLenderId(lenderId);
        return list.stream().map(this::toResponse).toList();
    }

    private BorrowRequest getOrThrow(Long id) {
        return borrowRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Borrow request not found"));
    }

    private BorrowRequestResponse toResponse(BorrowRequest br) {
        return BorrowRequestResponse.builder()
                .id(br.getId())
                .itemId(br.getItem().getItemId())
                .itemName(br.getItem().getItemName())
                .itemPhoto(br.getItem().getItemPhoto())
                .borrowerId(br.getBorrower().getId())
                .borrowerName(br.getBorrower().getName())
                .lenderId(br.getLender().getId())
                .lenderName(br.getLender().getName())
                .startDate(br.getStartDate())
                .endDate(br.getEndDate())
                .returnDate(br.getReturnDate())
                .status(br.getStatus())
                .build();
    }
}