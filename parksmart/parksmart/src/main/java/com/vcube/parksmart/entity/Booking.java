package com.vcube.parksmart.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "slot_id", nullable = false)
	private Slot slot;

	@Column(name = "vehicle_number", nullable = false)
	private String vehicleNumber;

	@Column(name = "booking_date", nullable = false)
	private LocalDate bookingDate;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Duration duration = Duration.FULL_DAY;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Status status = Status.ACTIVE;
	@CreationTimestamp
	@Column(name = "created_at",updatable=false)
	private LocalDateTime createdAt;

	public enum Duration {
		ONE_HOUR, HALF_DAY, FULL_DAY
	}

	public enum Status {
		ACTIVE, CANCELLED
	}

}
