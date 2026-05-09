package com.vcube.parksmart.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "slots")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Slot {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "slot_code", nullable = false, unique = true)
	private String slotCode; // e.g. A1, B5

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Zone zone; // A or B

	@Enumerated(EnumType.STRING)
	@Column(name = "slot_type", nullable = false)
	private SlotType slotType; // 2W or 4W

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Status status = Status.AVAILABLE;

	public enum Zone {
		A, B
	}

	public enum SlotType {
		TW, FW
	} // TW=2-Wheeler, FW=4-Wheeler

	public enum Status {
		AVAILABLE, BOOKED
	}

}
