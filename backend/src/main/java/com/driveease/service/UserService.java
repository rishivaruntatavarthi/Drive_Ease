package com.driveease.service;

import com.driveease.model.Role;
import com.driveease.model.User;
import com.driveease.repository.UserRepository;
import com.driveease.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Transactional
    public User register(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("An account already exists with email: " + user.getEmail());
        }

        // 1. Encode password before saving
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // 2. Set default initial wallet balance (Admins start at 0, Customers start with mock $2000!)
        if (user.getRole() == null) {
            user.setRole(Role.ROLE_CUSTOMER);
        }
        
        if (user.getRole() == Role.ROLE_CUSTOMER) {
            user.setBalance(2000.0); // Free $2000 mock wallet to play with!
        } else {
            user.setBalance(0.0);
        }

        return userRepository.save(user);
    }

    public Map<String, Object> login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        // Compare entered password with database password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // Generate JWT Token
        String token = jwtUtil.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("balance", user.getBalance());
        response.put("licenseNumber", user.getLicenseNumber());
        response.put("profilePicture", user.getProfilePicture());
        response.put("latitude", user.getLatitude());
        response.put("longitude", user.getLongitude());

        return response;
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));
    }

    @Transactional
    public User topUpBalance(String email, Double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Top-up amount must be positive");
        }
        User user = findByEmail(email);
        user.setBalance(user.getBalance() + amount);
        return userRepository.save(user);
    }

    @Transactional
    public User updateProfile(String email, String name, String licenseNumber, String profilePicture, Role role, Double latitude, Double longitude) {
        User user = findByEmail(email);
        if (name != null && !name.trim().isEmpty()) {
            user.setName(name);
        }
        if (licenseNumber != null && !licenseNumber.trim().isEmpty()) {
            user.setLicenseNumber(licenseNumber);
        }
        if (profilePicture != null) {
            user.setProfilePicture(profilePicture);
        }
        if (role != null) {
            user.setRole(role);
        }
        if (latitude != null) {
            user.setLatitude(latitude);
        }
        if (longitude != null) {
            user.setLongitude(longitude);
        }
        return userRepository.save(user);
    }
}
