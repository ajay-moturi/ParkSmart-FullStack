package com.vcube.parksmart.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {
	private Long id;
	private Long slotId; 
	private String slotCode;
	private String slotType;
	private String zone;
	private String userName;
	private String vehicleNumber;
	private String bookingDate;
	private String duration;
	private String status;

}
