package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import project.ShareSpace.dto.UserResponse;
import project.ShareSpace.entity.User;
import project.ShareSpace.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return toResponse(user);
    }

    public UserResponse updateProfile(Long id, String name, String department, Integer yearOfStudy) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (name != null && !name.isBlank()) user.setName(name);
        if (department != null && !department.isBlank()) user.setDepartment(department);
        if (yearOfStudy != null) user.setYearOfStudy(yearOfStudy);

        return toResponse(userRepository.save(user));
    }

    public static UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .collegeId(user.getCollege().getId())
                .collegeName(user.getCollege().getName())
                .email(user.getEmail())
                .department(user.getDepartment())
                .yearOfStudy(user.getYearOfStudy())
                .build();
    }
}