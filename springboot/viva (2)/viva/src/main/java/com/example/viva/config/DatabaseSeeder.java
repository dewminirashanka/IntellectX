package com.example.viva.config;

import com.example.viva.entity.Role;
import com.example.viva.entity.User;
import com.example.viva.entity.Wallet;
import com.example.viva.repository.RoleRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.repository.WalletRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Roles
        Role adminRole = roleRepository.findByRoleName("ROLE_ADMIN")
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setRoleName("ROLE_ADMIN");
                    return roleRepository.save(role);
                });

        Role userRole = roleRepository.findByRoleName("ROLE_USER")
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setRoleName("ROLE_USER");
                    return roleRepository.save(role);
                });

        // 2. Admin User
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@intellectx.lk");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setBio("System Administrator");
            admin.setReputationScore(100);
            admin.setActive(true);

            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);
            roles.add(userRole);
            admin.setRoles(roles);

            User savedAdmin = userRepository.save(admin);

            // Create Wallet for Admin
            Wallet wallet = new Wallet();
            wallet.setUser(savedAdmin);
            wallet.setBalanceCoins(100.0); // Admins get 100 starter coins
            wallet.setLockedCoins(0.0);
            wallet.setTotalEarned(100.0);
            walletRepository.save(wallet);

            System.out.println("============================================");
            System.out.println("  [DATABASE SEEDER] Seeded Admin account successfully!");
            System.out.println("  [DATABASE SEEDER] Username: admin");
            System.out.println("  [DATABASE SEEDER] Password: admin123");
            System.out.println("  [DATABASE SEEDER] Email: admin@intellectx.lk");
            System.out.println("============================================");
        }
    }
}
