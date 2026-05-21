package com.driveease.repository;

import com.driveease.model.Booking;
import com.driveease.model.BookingStatus;
import com.driveease.model.Car;
import com.driveease.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    List<Booking> findByUserOrderByCreatedAtDesc(User user);
    List<Booking> findByCarOrderByCreatedAtDesc(Car car);
    List<Booking> findAllByOrderByCreatedAtDesc();

    /**
     * Overlap Booking Guard: Counts active/confirmed bookings for a car that overlap with the requested dates.
     * Overlap mathematical condition: proposed_start <= existing_end AND existing_start <= proposed_end.
     */
    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.car.id = :carId " +
           "AND b.status IN (com.driveease.model.BookingStatus.CONFIRMED, com.driveease.model.BookingStatus.ACTIVE) " +
           "AND :startDate <= b.endDate " +
           "AND b.startDate <= :endDate")
    long countOverlappingBookings(
        @Param("carId") Long carId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
}
