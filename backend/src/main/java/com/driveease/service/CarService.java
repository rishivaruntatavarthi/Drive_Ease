package com.driveease.service;

import com.driveease.exception.ResourceNotFoundException;
import com.driveease.model.Car;
import com.driveease.model.CarCategory;
import com.driveease.model.CarStatus;
import com.driveease.repository.CarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CarService {

    @Autowired
    private CarRepository carRepository;

    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    public Car getCarById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with ID: " + id));
    }

    public List<Car> getCarsByStatus(CarStatus status) {
        return carRepository.findByStatus(status);
    }

    public List<Car> getCarsByCategory(CarCategory category) {
        return carRepository.findByCategory(category);
    }

    public List<Car> getCarsByLocation(String location) {
        return carRepository.findByLocation(location);
    }

    public List<Car> getCarsByLocationAndStatus(String location, CarStatus status) {
        return carRepository.findByLocationAndStatus(location, status);
    }

    public List<Car> getCarsByLocationAndCategory(String location, CarCategory category) {
        return carRepository.findByLocationAndCategory(location, category);
    }

    @Transactional
    public Car createCar(Car car) {
        if (carRepository.existsByPlateNumber(car.getPlateNumber())) {
            throw new IllegalArgumentException("A vehicle with plate number " + car.getPlateNumber() + " already exists.");
        }
        return carRepository.save(car);
    }

    @Transactional
    public Car updateCar(Long id, Car carDetails) {
        Car car = getCarById(id);
        
        car.setMake(carDetails.getMake());
        car.setModel(carDetails.getModel());
        car.setYear(carDetails.getYear());
        car.setPricePerDay(carDetails.getPricePerDay());
        car.setCategory(carDetails.getCategory());
        
        if (carDetails.getLocation() != null) {
            car.setLocation(carDetails.getLocation());
        }
        if (carDetails.getStatus() != null) {
            car.setStatus(carDetails.getStatus());
        }
        if (carDetails.getImageUrl() != null) {
            car.setImageUrl(carDetails.getImageUrl());
        }

        return carRepository.save(car);
    }

    @Transactional
    public void deleteCar(Long id) {
        Car car = getCarById(id);
        carRepository.delete(car);
    }
}
