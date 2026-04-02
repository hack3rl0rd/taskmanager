package com.taskflow.config;

import com.taskflow.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
@EnableMethodSecurity(prePostEnabled = true)
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/admin/**").hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers("/api/tasks/leader-dashboard/**").hasRole("ADMIN_LEADER")
                        .requestMatchers("/api/tasks/kpi/**").hasRole("ADMIN")
                        .requestMatchers("/api/tasks/available/**").hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers("/api/tasks/my-tasks/**").hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers("/api/tasks/user-tasks/**").hasAnyRole("USER", "ADMIN", "ADMIN_LEADER")
                        .requestMatchers("/api/name-card-requests/pending/**").hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/*/status", HttpMethod.PATCH.name())).hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/approve", HttpMethod.POST.name())).hasRole("USER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/request-changes", HttpMethod.POST.name())).hasRole("USER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/assign", HttpMethod.PATCH.name())).hasRole("ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/take", HttpMethod.PATCH.name())).hasRole("ADMIN")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/result", HttpMethod.POST.name())).hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/request-update", HttpMethod.POST.name())).hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/**/claim", HttpMethod.PATCH.name())).hasAnyRole("ADMIN", "ADMIN_LEADER")
                        .requestMatchers(new AntPathRequestMatcher("/api/tasks/*/visibility", HttpMethod.PATCH.name())).hasRole("ADMIN_LEADER")
                        .requestMatchers("/api/notifications/**").authenticated()
                        .requestMatchers("/api/messages/**").authenticated()
                        .requestMatchers("/api/task-files/**").authenticated()
                        .anyRequest().authenticated()
                )
                .sessionManagement(sess -> sess
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(new JwtAuthenticationFilter(jwtUtil, userDetailsService), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter(jwtUtil, userDetailsService);
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }
}
