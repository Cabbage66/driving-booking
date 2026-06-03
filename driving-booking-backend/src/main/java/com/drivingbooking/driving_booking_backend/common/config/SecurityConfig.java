package com.drivingbooking.driving_booking_backend.common.config;

import com.drivingbooking.driving_booking_backend.common.security.JwtAuthenticationFilter;
import com.drivingbooking.driving_booking_backend.common.security.JwtProperties;
import com.drivingbooking.driving_booking_backend.common.security.RestAccessDeniedHandler;
import com.drivingbooking.driving_booking_backend.common.security.RestAuthenticationEntryPoint;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;

@Configuration
@EnableMethodSecurity
@EnableConfigurationProperties(JwtProperties.class)
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;
    private final RestAccessDeniedHandler accessDeniedHandler;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            RestAuthenticationEntryPoint authenticationEntryPoint,
            RestAccessDeniedHandler accessDeniedHandler) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                        .requestMatchers(HttpMethod.POST, "/auth/register/student", "/auth/login", "/auth/refresh-token", "/auth/logout")
                        .permitAll()
                        .requestMatchers(HttpMethod.GET, "/practice/pass-score").authenticated()
                        .requestMatchers(HttpMethod.GET, "/media/**").permitAll()
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/learning/categories", "/learning/materials", "/learning/materials/*", "/notices", "/notices/*")
                        .authenticated()
                        .requestMatchers(HttpMethod.GET, "/messages/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/messages/read").authenticated()
                        .requestMatchers(HttpMethod.GET, "/practice/**", "/mock-exams/**").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/practice/**", "/mock-exams/**").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.PUT, "/learning/materials/*/progress").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/learning/records/summary").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/schedules/available").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/appointments").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.GET, "/appointments/my").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/evaluations").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/appointments/*/cancel").hasAnyRole("STUDENT", "INSTRUCTOR")
                        .requestMatchers("/students/me/**").hasRole("STUDENT")
                        .requestMatchers("/instructors/me/**").hasRole("INSTRUCTOR")
                        .requestMatchers("/auth/me", "/users/me", "/users/me/password").authenticated()
                        .requestMatchers(HttpMethod.GET, "/instructors", "/instructors/*").authenticated()
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(
                "http://localhost:5171",
                "http://localhost:5172",
                "http://127.0.0.1:5171",
                "http://127.0.0.1:5172"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
