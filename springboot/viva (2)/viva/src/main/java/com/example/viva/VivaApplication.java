package com.example.viva;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
public class VivaApplication {

	public static void main(String[] args) {
		SpringApplication.run(VivaApplication.class, args);
	}

	@Bean
	public CommandLineRunner schemaUpdater(JdbcTemplate jdbcTemplate) {
		return args -> {
			try {
				System.out.println("Updating schema: altering offered_skill_id to be nullable...");
				jdbcTemplate.execute("ALTER TABLE barter_proposals MODIFY COLUMN offered_skill_id bigint NULL");
				System.out.println("Schema update successful: offered_skill_id is now nullable!");

				System.out.println("Updating schema: altering profile_image_url and cover_image_url to LONGTEXT...");
				jdbcTemplate.execute("ALTER TABLE users MODIFY COLUMN profile_image_url LONGTEXT");
				jdbcTemplate.execute("ALTER TABLE users MODIFY COLUMN cover_image_url LONGTEXT");
				System.out.println("Schema update successful: image URLs are now LONGTEXT!");
			} catch (Exception e) {
				System.err.println("Note: Schema update info: " + e.getMessage());
			}
		};
	}
}
