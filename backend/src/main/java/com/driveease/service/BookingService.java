package com.driveease.service;

import com.driveease.exception.CarAlreadyBookedException;
import com.driveease.exception.ResourceNotFoundException;
import com.driveease.model.*;
import com.driveease.repository.BookingRepository;
import com.driveease.repository.CarRepository;
import com.driveease.repository.PaymentRepository;
import com.driveease.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Booking> getBookingsByUser(User user) {
        return bookingRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
    }

    @Transactional
    public Booking createBooking(Long carId, LocalDate startDate, LocalDate endDate, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found"));

        // 1. Verify Car is not undergoing maintenance
        if (car.getStatus() == CarStatus.MAINTENANCE) {
            throw new IllegalArgumentException("This vehicle is currently undergoing maintenance and is unavailable.");
        }

        // 2. Validate Reservation Dates
        LocalDate today = LocalDate.now();
        if (startDate.isBefore(today)) {
            throw new IllegalArgumentException("Reservation start date cannot be in the past.");
        }
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("Reservation end date must be after or equal to the start date.");
        }

        // 3. Overlap Booking Guard Check
        long overlappingCount = bookingRepository.countOverlappingBookings(carId, startDate, endDate);
        if (overlappingCount > 0) {
            throw new CarAlreadyBookedException("This vehicle is already reserved for part or all of the selected dates.");
        }

        // 4. Calculate Rental Duration (partial days count as 1 full day)
        long rentalDays = ChronoUnit.DAYS.between(startDate, endDate) + 1;

        // 5. Dynamic Pricing Engine calculations
        double basePrice = rentalDays * car.getPricePerDay();
        double finalPrice = basePrice;

        // Apply duration discounts: 5% off for >3 days, 10% off for >7 days
        if (rentalDays >= 7) {
            finalPrice = basePrice * 0.90; // 10% off
        } else if (rentalDays >= 3) {
            finalPrice = basePrice * 0.95; // 5% off
        }

        // Create booking in PENDING state
        Booking booking = new Booking(user, car, startDate, endDate, finalPrice, BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking confirmAndPay(Long bookingId, String userEmail) {
        Booking booking = getBookingById(bookingId);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You are not authorized to pay for this booking");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Booking is not in a payable state. Current status: " + booking.getStatus());
        }

        // 1. Check if user has sufficient mock wallet balance
        double price = booking.getTotalPrice();
        if (user.getBalance() < price) {
            throw new IllegalArgumentException(
                String.format("Insufficient mock balance. Total required: $%.2f. Current wallet balance: $%.2f. Please top-up.", price, user.getBalance())
            );
        }

        // 2. Transact: Deduct from customer's simulated wallet
        user.setBalance(user.getBalance() - price);
        userRepository.save(user);

        // 3. Generate transaction receipt
        Payment payment = new Payment(booking, price, UUID.randomUUID().toString(), PaymentStatus.PAID);
        paymentRepository.save(payment);

        // 4. Update booking status
        booking.setStatus(BookingStatus.CONFIRMED);
        
        // If booking starts today, transition immediately to ACTIVE and set car status to RENTED
        if (booking.getStartDate().equals(LocalDate.now())) {
            booking.setStatus(BookingStatus.ACTIVE);
            Car car = booking.getCar();
            car.setStatus(CarStatus.RENTED);
            carRepository.save(car);
        }

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking activateRental(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new IllegalStateException("Rental must be CONFIRMED and paid to activate.");
        }

        booking.setStatus(BookingStatus.ACTIVE);
        Car car = booking.getCar();
        car.setStatus(CarStatus.RENTED);
        carRepository.save(car);

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking completeRental(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        if (booking.getStatus() != BookingStatus.ACTIVE) {
            throw new IllegalStateException("Only active rentals can be completed upon return.");
        }

        // Mark booking completed
        booking.setStatus(BookingStatus.COMPLETED);

        // Release the car back to AVAILABLE status
        Car car = booking.getCar();
        car.setStatus(CarStatus.AVAILABLE);
        carRepository.save(car);

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, String userEmail) {
        Booking booking = getBookingById(bookingId);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;
        boolean isOwner = booking.getUser().getId().equals(user.getId());

        if (!isAdmin && !isOwner) {
            throw new IllegalArgumentException("Not authorized to cancel this booking.");
        }

        if (booking.getStatus() == BookingStatus.ACTIVE || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new IllegalStateException("Active or completed rentals cannot be cancelled.");
        }

        // Handle refund if already paid/confirmed
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            Payment payment = paymentRepository.findByBooking(booking).orElse(null);
            if (payment != null && payment.getStatus() == PaymentStatus.PAID) {
                // Refund 100% back to simulated wallet
                User customer = booking.getUser();
                customer.setBalance(customer.getBalance() + booking.getTotalPrice());
                userRepository.save(customer);

                payment.setStatus(PaymentStatus.REFUNDED);
                paymentRepository.save(payment);
            }
        }

        booking.setStatus(BookingStatus.CANCELLED);
        
        // Ensure car is released to AVAILABLE if it was somehow set to RENTED
        Car car = booking.getCar();
        if (car.getStatus() == CarStatus.RENTED) {
            car.setStatus(CarStatus.AVAILABLE);
            carRepository.save(car);
        }

        return bookingRepository.save(booking);
    }
}
