package com.vcube.parksmart.dto;

import java.time.LocalDate;
import com.vcube.parksmart.entity.Booking;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequest {
	private Long slotId;
	private String vehicleNumber;
	private LocalDate bookingDate;
	private Booking.Duration duration;

}
