package com.driveease.controller;

import com.driveease.model.Car;
import com.driveease.model.CarCategory;
import com.driveease.model.CarStatus;
import com.driveease.service.CarService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/cars")
@CrossOrigin(origins = "*")
public class CarController {

    @Autowired
    private CarService carService;

    @GetMapping
    public ResponseEntity<List<Car>> getCars(
            @RequestParam(value = "status", required = false) CarStatus status,
            @RequestParam(value = "category", required = false) CarCategory category,
            @RequestParam(value = "location", required = false) String location) {
        
        if (location != null && !location.trim().isEmpty()) {
            if (status != null) {
                return ResponseEntity.ok(carService.getCarsByLocationAndStatus(location, status));
            } else if (category != null) {
                return ResponseEntity.ok(carService.getCarsByLocationAndCategory(location, category));
            }
            return ResponseEntity.ok(carService.getCarsByLocation(location));
        }
        
        if (status != null) {
            return ResponseEntity.ok(carService.getCarsByStatus(status));
        } else if (category != null) {
            return ResponseEntity.ok(carService.getCarsByCategory(category));
        }
        
        return ResponseEntity.ok(carService.getAllCars());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCarById(@PathVariable Long id) {
        try {
            Car car = carService.getCarById(id);
            return ResponseEntity.ok(car);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping
    public ResponseEntity<?> createCar(@RequestBody Car car) {
        try {
            Car savedCar = carService.createCar(car);
            return new ResponseEntity<>(savedCar, HttpStatus.CREATED);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCar(@PathVariable Long id, @RequestBody Car carDetails) {
        try {
            Car updatedCar = carService.updateCar(id, carDetails);
            return ResponseEntity.ok(updatedCar);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCar(@PathVariable Long id) {
        try {
            carService.deleteCar(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Car deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }
}
