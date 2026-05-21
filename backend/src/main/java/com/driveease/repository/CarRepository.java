package com.driveease.repository;

import com.driveease.model.Car;
import com.driveease.model.CarCategory;
import com.driveease.model.CarStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CarRepository extends JpaRepository<Car, Long> {
    List<Car> findByStatus(CarStatus status);
    List<Car> findByCategory(CarCategory category);
    List<Car> findByLocation(String location);
    List<Car> findByLocationAndStatus(String location, CarStatus status);
    List<Car> findByLocationAndCategory(String location, CarCategory category);
    boolean existsByPlateNumber(String plateNumber);
}
