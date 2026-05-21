package com.driveease;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DriveEaseApplication {

    public static void main(String[] args) {
        SpringApplication.run(DriveEaseApplication.class, args);
        System.out.println("🚀 DriveEase Car Rental Spring Boot Server Launched Successfully!");
        System.out.println("🔗 Backend Base URL: http://localhost:8097/api");
        System.out.println("📊 Connected to MySQL database [driveease_db] on port 3306");
    }
}
