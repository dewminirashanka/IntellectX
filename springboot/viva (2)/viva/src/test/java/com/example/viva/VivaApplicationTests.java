package com.example.viva;

import com.example.viva.entity.User;
import com.example.viva.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootTest
class VivaApplicationTests {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Test
	void resetPasswords() {
		userRepository.findByUsername("naduni").ifPresent(user -> {
			user.setPassword(passwordEncoder.encode("password123"));
			userRepository.save(user);
			System.out.println("Naduni's password reset to 'password123'");
		});
	}

}
