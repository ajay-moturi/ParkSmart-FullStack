package com.vcube.parksmart.service;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.vcube.parksmart.dto.BookingRequest;
import com.vcube.parksmart.dto.BookingResponse;
import com.vcube.parksmart.entity.Booking;
import com.vcube.parksmart.entity.Slot;
import com.vcube.parksmart.entity.User;
import com.vcube.parksmart.repository.BookingRepository;
import com.vcube.parksmart.repository.SlotRepository;
import com.vcube.parksmart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
@Service
@RequiredArgsConstructor
public class BookingService {
	private final BookingRepository bookingRepo;
	private final SlotRepository slotRepo;
	private final UserRepository userRepo;

	@Transactional
	public BookingResponse bookSlot(BookingRequest req, Long userId) {
		Slot slot = slotRepo.findById(req.getSlotId()).orElseThrow(() -> new RuntimeException("Slot not found"));

		if (slot.getStatus() == Slot.Status.BOOKED)
			throw new RuntimeException("Slot already booked");

		User user = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

		slot.setStatus(Slot.Status.BOOKED);
		slotRepo.save(slot);

		Booking booking = Booking.builder().user(user).slot(slot).vehicleNumber(req.getVehicleNumber().toUpperCase())
				.bookingDate(req.getBookingDate()).duration(req.getDuration()).status(Booking.Status.ACTIVE).build();

		return toResponse(bookingRepo.save(booking));
	}

	@Transactional
	public void cancelBooking(Long bookingId, Long userId) {
		Booking booking = bookingRepo.findById(bookingId).orElseThrow(() -> new RuntimeException("Booking not found"));

		if (!booking.getUser().getId().equals(userId))
			throw new RuntimeException("Not authorized to cancel this booking");

		booking.setStatus(Booking.Status.CANCELLED);
		booking.getSlot().setStatus(Slot.Status.AVAILABLE);
		slotRepo.save(booking.getSlot());
		bookingRepo.save(booking);
	}

	@Transactional
	public void adminReleaseSlot(Long slotId) {
		Slot slot = slotRepo.findById(slotId).orElseThrow(() -> new RuntimeException("Slot not found"));

		bookingRepo.findAll().stream()
				.filter(b -> b.getSlot().getId().equals(slotId) && b.getStatus() == Booking.Status.ACTIVE)
				.forEach(b -> {
					b.setStatus(Booking.Status.CANCELLED);
					bookingRepo.save(b);
				});

		slot.setStatus(Slot.Status.AVAILABLE);
		slotRepo.save(slot);
	}

	public List<BookingResponse> getAllBookings() {
		return bookingRepo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
	}

	public List<BookingResponse> getMyBookings(Long userId) {
		return bookingRepo.findByUserId(userId).stream().map(this::toResponse).collect(Collectors.toList());
	}

	public List<Slot> getAllSlots() {
		return slotRepo.findAll();
	}

	private BookingResponse toResponse(Booking b) {
		return BookingResponse.builder().id(b.getId()).slotId(b.getSlot().getId()).slotCode(b.getSlot().getSlotCode())
				.slotType(b.getSlot().getSlotType().name()).zone(b.getSlot().getZone().name())
				.userName(b.getUser().getName()).vehicleNumber(b.getVehicleNumber())
				.bookingDate(b.getBookingDate().toString()).duration(b.getDuration().name())
				.status(b.getStatus().name()).build();

	}
}
