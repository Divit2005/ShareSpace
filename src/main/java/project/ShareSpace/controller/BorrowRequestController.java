package project.ShareSpace.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import project.ShareSpace.dto.BorrowRequestDto;
import project.ShareSpace.dto.BorrowRequestResponse;
import project.ShareSpace.entity.enums.BorrowStatus;
import project.ShareSpace.service.BorrowRequestService;

import java.util.List;

@RestController
@RequestMapping("/api/borrow-requests")
@RequiredArgsConstructor
public class BorrowRequestController {

    private final BorrowRequestService borrowRequestService;

    @PostMapping
    public ResponseEntity<BorrowRequestResponse> createRequest(@Valid @RequestBody BorrowRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(borrowRequestService.createRequest(dto));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BorrowRequestResponse> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(borrowRequestService.getRequestById(id));
    }

    @GetMapping("/borrower/{borrowerId}")
    public ResponseEntity<List<BorrowRequestResponse>> getByBorrower(
            @PathVariable Long borrowerId,
            @RequestParam(required = false) BorrowStatus status) {
        return ResponseEntity.ok(borrowRequestService.getRequestsByBorrower(borrowerId, status));
    }

    @GetMapping("/lender/{lenderId}")
    public ResponseEntity<List<BorrowRequestResponse>> getByLender(
            @PathVariable Long lenderId,
            @RequestParam(required = false) BorrowStatus status) {
        return ResponseEntity.ok(borrowRequestService.getRequestsByLender(lenderId, status));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<BorrowRequestResponse> approveRequest(
            @PathVariable Long id,
            @RequestParam Long lenderId) {
        return ResponseEntity.ok(borrowRequestService.approveRequest(id, lenderId));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<BorrowRequestResponse> rejectRequest(
            @PathVariable Long id,
            @RequestParam Long lenderId) {
        return ResponseEntity.ok(borrowRequestService.rejectRequest(id, lenderId));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<BorrowRequestResponse> cancelRequest(
            @PathVariable Long id,
            @RequestParam Long borrowerId) {
        return ResponseEntity.ok(borrowRequestService.cancelRequest(id, borrowerId));
    }

    @PatchMapping("/{id}/return")
    public ResponseEntity<BorrowRequestResponse> markReturned(
            @PathVariable Long id,
            @RequestParam Long lenderId) {
        return ResponseEntity.ok(borrowRequestService.markReturned(id, lenderId));
    }
}