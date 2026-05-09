package com.vcube.parksmart.controller;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vcube.parksmart.dto.BookingRequest;
import com.vcube.parksmart.entity.Slot;
import com.vcube.parksmart.security.CustomUserDetails;
import com.vcube.parksmart.service.BookingService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ParkingController {
	private final BookingService bookingService;

	// ── GET all slots ─────────────────────────────────────────
	@GetMapping("/slots")
	public ResponseEntity<List<Slot>> getAllSlots() {
		return ResponseEntity.ok(bookingService.getAllSlots());
	}

	// ── POST book a slot ──────────────────────────────────────
	@PostMapping("/bookings")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> bookSlot(@RequestBody BookingRequest req,
			@AuthenticationPrincipal UserDetails userDetails) {
		try {
			Long userId = ((CustomUserDetails) userDetails).getId();
			return ResponseEntity.ok(bookingService.bookSlot(req, userId));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// ── DELETE cancel my booking ──────────────────────────────
	@DeleteMapping("/bookings/{id}")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> cancelBooking(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
		try {
			Long userId = ((CustomUserDetails) userDetails).getId();
			bookingService.cancelBooking(id, userId);
			return ResponseEntity.ok(Map.of("message", "Booking cancelled successfully"));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// ── GET my bookings ───────────────────────────────────────
	@GetMapping("/bookings/my")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> getMyBookings(@AuthenticationPrincipal UserDetails userDetails) {
		try {
			Long userId = ((CustomUserDetails) userDetails).getId();
			return ResponseEntity.ok(bookingService.getMyBookings(userId));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

	// ── ADMIN: GET all bookings ───────────────────────────────
	@GetMapping("/admin/bookings")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> getAllBookings() {
		return ResponseEntity.ok(bookingService.getAllBookings());
	}

	// ── ADMIN: Release a slot ─────────────────────────────────
	@PutMapping("/admin/slots/{slotId}/release")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> releaseSlot(@PathVariable Long slotId) {
		try {
			bookingService.adminReleaseSlot(slotId);
			return ResponseEntity.ok(Map.of("message", "Slot released successfully"));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
		}
	}

}
