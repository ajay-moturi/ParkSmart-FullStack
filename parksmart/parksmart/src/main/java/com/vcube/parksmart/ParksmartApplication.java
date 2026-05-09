package com.vcube.parksmart;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class ParksmartApplication {

	public static void main(String[] args) {
//		// Temporarily generate hash
//        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
//        String hash = encoder.encode("admin123");
//        System.out.println("=============================");
//        System.out.println("HASH = " + hash);
//        System.out.println("=============================");
		SpringApplication.run(ParksmartApplication.class, args);
	}

}
