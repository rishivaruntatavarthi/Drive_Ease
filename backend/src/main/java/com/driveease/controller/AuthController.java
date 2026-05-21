package com.driveease.controller;

import com.driveease.model.User;
import com.driveease.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            User registeredUser = userService.register(user);
            return new ResponseEntity<>(registeredUser, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        if (email == null || password == null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email and password are required");
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }

        try {
            Map<String, Object> loginResponse = userService.login(email, password);
            return ResponseEntity.ok(loginResponse);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentEmail = authentication.getName();

        try {
            User user = userService.findByEmail(currentEmail);
            
            Map<String, Object> profile = new HashMap<>();
            profile.put("id", user.getId());
            profile.put("name", user.getName());
            profile.put("email", user.getEmail());
            profile.put("role", user.getRole().name());
            profile.put("balance", user.getBalance());
            profile.put("licenseNumber", user.getLicenseNumber());
            profile.put("profilePicture", user.getProfilePicture());
            profile.put("latitude", user.getLatitude());
            profile.put("longitude", user.getLongitude());
            
            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to retrieve profile: " + e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> payload) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentEmail = authentication.getName();

        String name = payload.get("name") != null ? payload.get("name").toString() : null;
        String licenseNumber = payload.get("licenseNumber") != null ? payload.get("licenseNumber").toString() : null;
        String profilePicture = payload.get("profilePicture") != null ? payload.get("profilePicture").toString() : null;
        
        com.driveease.model.Role role = null;
        if (payload.get("role") != null) {
            try {
                role = com.driveease.model.Role.valueOf(payload.get("role").toString());
            } catch (Exception e) {
                // ignore invalid role enum
            }
        }
        
        Double latitude = null;
        if (payload.get("latitude") != null) {
            try {
                latitude = Double.valueOf(payload.get("latitude").toString());
            } catch (Exception e) {
                // ignore invalid coordinate double
            }
        }
        
        Double longitude = null;
        if (payload.get("longitude") != null) {
            try {
                longitude = Double.valueOf(payload.get("longitude").toString());
            } catch (Exception e) {
                // ignore invalid coordinate double
            }
        }

        try {
            User updated = userService.updateProfile(currentEmail, name, licenseNumber, profilePicture, role, latitude, longitude);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", updated.getId());
            response.put("name", updated.getName());
            response.put("email", updated.getEmail());
            response.put("role", updated.getRole().name());
            response.put("balance", updated.getBalance());
            response.put("licenseNumber", updated.getLicenseNumber());
            response.put("profilePicture", updated.getProfilePicture());
            response.put("latitude", updated.getLatitude());
            response.put("longitude", updated.getLongitude());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/topup")
    public ResponseEntity<?> topUpBalance(@RequestBody Map<String, Double> payload) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentEmail = authentication.getName();
        Double amount = payload.get("amount");

        if (amount == null || amount <= 0) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Invalid top-up amount");
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }

        try {
            User updatedUser = userService.topUpBalance(currentEmail, amount);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Simulated wallet topped up successfully!");
            response.put("balance", updatedUser.getBalance());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }
}
