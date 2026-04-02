package com.taskflow.config;

import com.taskflow.entity.User;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            log.info("No users found. Initializing default users...");
            User admin = User.builder()
                    .name("Admin User")
                    .email("admin@taskflow.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("Default admin user created: admin@taskflow.com");
        }

        if (!userRepository.existsByEmail("adminleader@taskflow.com")) {
            User leader = User.builder()
                    .name("Admin Leader")
                    .email("adminleader@taskflow.com")
                    .password(passwordEncoder.encode("leader123"))
                    .role(User.Role.ADMIN_LEADER)
                    .build();
            userRepository.save(leader);
            log.info("Default admin leader user created: adminleader@taskflow.com");
        }

        if (!userRepository.existsByEmail("user@taskflow.com")) {
            User user = User.builder()
                    .name("User")
                    .email("user@taskflow.com")
                    .password(passwordEncoder.encode("user123"))
                    .role(User.Role.USER)
                    .build();
            userRepository.save(user);
            log.info("Default user created: user@taskflow.com");
        }
    }
}
