package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import project.ShareSpace.dto.AuthResponse;
import project.ShareSpace.dto.LoginRequest;
import project.ShareSpace.dto.RegisterRequest;
import project.ShareSpace.entity.College;
import project.ShareSpace.entity.User;
import project.ShareSpace.repository.CollegeRepository;
import project.ShareSpace.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CollegeRepository collegeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        College college = collegeRepository.findById(request.getCollegeId())
                .orElseThrow(() -> new IllegalArgumentException("College not found"));

        User user = User.builder()
                .name(request.getName())
                .college(college)
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .department(request.getDepartment())
                .yearOfStudy(request.getYearOfStudy())
                .build();

        User saved = userRepository.save(user);

        return createAuthResponse(saved);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        return createAuthResponse(user);
    }

    private AuthResponse createAuthResponse(User user) {
        return new AuthResponse(
                jwtService.createAccessToken(user.getId()),
                "Bearer",
                jwtService.getAccessTokenTtlMs(),
                UserService.toResponse(user)
        );
    }
}