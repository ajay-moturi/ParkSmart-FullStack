package com.vcube.parksmart.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vcube.parksmart.entity.User;
import com.vcube.parksmart.repository.UserRepository;
import com.vcube.parksmart.security.JwtUtil;

import lombok.Data;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

	private final UserRepository userRepo;
	private final PasswordEncoder encoder;
	private final AuthenticationManager authManager;
	private final JwtUtil jwtUtil;

	// ── Register ──────────────────────────────────────────────
	@PostMapping("/register")
	public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
		if (userRepo.existsByEmail(req.getEmail()))
			return ResponseEntity.badRequest().body(Map.of("message", "Email already registered"));

		User user = User.builder().name(req.getName()).email(req.getEmail()).password(encoder.encode(req.getPassword()))
				.role(User.Role.USER).build();

		userRepo.save(user);
		return ResponseEntity.ok(Map.of("message", "Registered successfully"));
	}

	// ── Login ─────────────────────────────────────────────────
	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody LoginRequest req) {
		try {
			Authentication auth = authManager
					.authenticate(new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));

			User user = userRepo.findByEmail(req.getEmail()).orElseThrow();
			String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

			return ResponseEntity.ok(Map.of("token", token, "name", user.getName(), "role", user.getRole().name()));

		} catch (BadCredentialsException e) {
			return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
		}
	}

	// ── Inner DTOs ────────────────────────────────────────────
	@Data
	static class RegisterRequest {
		private String name, email, password;
	}

	@Data
	static class LoginRequest {
		private String email, password;
	}

}
