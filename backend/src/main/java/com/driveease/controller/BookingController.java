package com.driveease.controller;

import com.driveease.model.Booking;
import com.driveease.model.Role;
import com.driveease.model.User;
import com.driveease.service.BookingService;
import com.driveease.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<?> getBookings() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        
        try {
            User user = userService.findByEmail(email);
            if (user.getRole() == Role.ROLE_ADMIN) {
                // Admins see all bookings in the system
                return ResponseEntity.ok(bookingService.getAllBookings());
            } else {
                // Customers see only their bookings
                return ResponseEntity.ok(bookingService.getBookingsByUser(user));
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        try {
            User user = userService.findByEmail(email);
            Booking booking = bookingService.getBookingById(id);

            // Access control check: Only admin or the booking owner can view this booking
            boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;
            boolean isOwner = booking.getUser().getId().equals(user.getId());

            if (!isAdmin && !isOwner) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Not authorized to view this booking");
                return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
            }

            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> payload) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = authentication.getName();

        Long carId = Long.valueOf(payload.get("carId").toString());
        LocalDate startDate = LocalDate.parse(payload.get("startDate").toString());
        LocalDate endDate = LocalDate.parse(payload.get("endDate").toString());

        try {
            Booking booking = bookingService.createBooking(carId, startDate, endDate, userEmail);
            return new ResponseEntity<>(booking, HttpStatus.CREATED);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payForBooking(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = authentication.getName();

        try {
            Booking confirmedBooking = bookingService.confirmAndPay(id, userEmail);
            return ResponseEntity.ok(confirmedBooking);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/{id}/activate")
    public ResponseEntity<?> activateBooking(@PathVariable Long id) {
        try {
            Booking activatedBooking = bookingService.activateRental(id);
            return ResponseEntity.ok(activatedBooking);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<?> completeBooking(@PathVariable Long id) {
        try {
            Booking completedBooking = bookingService.completeRental(id);
            return ResponseEntity.ok(completedBooking);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userEmail = authentication.getName();

        try {
            Booking cancelledBooking = bookingService.cancelBooking(id, userEmail);
            return ResponseEntity.ok(cancelledBooking);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }
}
