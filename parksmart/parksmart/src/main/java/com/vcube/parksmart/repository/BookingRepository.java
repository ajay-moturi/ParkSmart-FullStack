package com.vcube.parksmart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.vcube.parksmart.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {
	List<Booking> findByUserId(Long userId);

	List<Booking> findByStatus(Booking.Status status);

	boolean existsBySlotIdAndStatus(Long slotId, Booking.Status status);

}
