package com.vcube.parksmart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.vcube.parksmart.entity.Slot;

public interface SlotRepository extends JpaRepository<Slot, Long> {
	List<Slot> findByStatus(Slot.Status status);

	List<Slot> findBySlotType(Slot.SlotType type);
}
