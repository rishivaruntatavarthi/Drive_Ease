package com.driveease;

import com.driveease.model.*;
import com.driveease.repository.CarRepository;
import com.driveease.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Users if database is empty
        if (userRepository.count() == 0) {
            System.out.println("🌱 Seeding initial user accounts...");
            
            // Seed Admin User
            User admin = new User(
                "System Admin",
                "admin@driveease.com",
                passwordEncoder.encode("admin123"),
                Role.ROLE_ADMIN,
                "ADM-999-XYZ",
                0.0
            );
            admin.setProfilePicture("https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150");
            userRepository.save(admin);
            System.out.println("✅ Seeded Admin Account: admin@driveease.com / admin123");

            // Seed Standard Customer User
            User customer = new User(
                "John Doe",
                "customer@driveease.com",
                passwordEncoder.encode("customer123"),
                Role.ROLE_CUSTOMER,
                "LIC-456-DLN",
                150000.0 // john starts with a nice starter balance of ₹1,50,000!
            );
            customer.setProfilePicture("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150");
            userRepository.save(customer);
            System.out.println("✅ Seeded Customer Account: customer@driveease.com / customer123");
        }

        // 2. Seed Cars if database is empty
        if (carRepository.count() == 0) {
            System.out.println("🌱 Seeding vehicle fleet inventory...");

            Car tesla = new Car(
                "Tesla",
                "Model 3",
                2023,
                "EV-TESLA3",
                10000.0,
                CarCategory.ELECTRIC,
                CarStatus.AVAILABLE,
                "https://images.unsplash.com/photo-1563720223185-11003d516935?w=500",
                "Palakol"
            );
            carRepository.save(tesla);

            Car bmw = new Car(
                "BMW",
                "X5",
                2022,
                "SUV-BMWX5",
                15000.0,
                CarCategory.SUV,
                CarStatus.AVAILABLE,
                "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500",
                "Bhimavaram"
            );
            carRepository.save(bmw);

            Car audi = new Car(
                "Audi",
                "R8 Spyder",
                2023,
                "LUX-AUDIR8",
                25000.0,
                CarCategory.LUXURY,
                CarStatus.AVAILABLE,
                "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=500",
                "Narsapuram"
            );
            carRepository.save(audi);

            Car honda = new Car(
                "Honda",
                "Civic Sedan",
                2021,
                "SED-CIVIC8",
                3500.0,
                CarCategory.SEDAN,
                CarStatus.AVAILABLE,
                "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500",
                "Penugonda"
            );
            carRepository.save(honda);

            Car explorer = new Car(
                "Ford",
                "Explorer",
                2022,
                "SUV-FORDEXP",
                7500.0,
                CarCategory.SUV,
                CarStatus.AVAILABLE,
                "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=500",
                "Palakol"
            );
            carRepository.save(explorer);

            System.out.println("✅ Seeded 5 vehicles into the fleet successfully!");
        }

        // 3. Auto-repair legacy low prices (legacy or user-added vehicles under ₹300)
        Iterable<Car> allCars = carRepository.findAll();
        boolean modifiedAny = false;
        for (Car car : allCars) {
            if (car.getPricePerDay() != null && car.getPricePerDay() < 300.0) {
                System.out.println("⚠️ Found vehicle with unrealistic price: " + car.getMake() + " " + car.getModel() + " (₹" + car.getPricePerDay() + ")");
                car.setPricePerDay(3500.0); // upscale to a standard reasonable ₹3,500/day
                carRepository.save(car);
                System.out.println("🔧 Auto-upscaled price to ₹3,500.0 successfully!");
                modifiedAny = true;
            }
        }
        if (modifiedAny) {
            System.out.println("✅ All vehicle pricing sanitized successfully!");
        }
    }
}
