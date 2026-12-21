package project.ShareSpace.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import project.ShareSpace.dto.CollegeRequest;
import project.ShareSpace.dto.CollegeResponse;
import project.ShareSpace.entity.College;
import project.ShareSpace.repository.CollegeRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CollegeService {

    private final CollegeRepository collegeRepository;

    public CollegeResponse createCollege(CollegeRequest request) {
        String name = request.getName().trim();
        String city = request.getCity().trim();

        if (collegeRepository.existsByNameIgnoreCaseAndCityIgnoreCase(name, city)) {
            throw new IllegalArgumentException("College already exists in this city");
        }

        College college = College.builder()
                .name(name)
                .city(city)
                .build();

        return toResponse(collegeRepository.save(college));
    }

    public List<CollegeResponse> getAllColleges(String city, String search) {
        List<College> colleges;
        if (search != null && !search.isBlank()) {
            colleges = collegeRepository.findByNameContainingIgnoreCase(search.trim());
        } else if (city != null && !city.isBlank()) {
            colleges = collegeRepository.findByCityIgnoreCase(city.trim());
        } else {
            colleges = collegeRepository.findAll();
        }
        return colleges.stream().map(this::toResponse).toList();
    }

    public CollegeResponse getCollegeById(Long id) {
        College college = collegeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("College not found"));
        return toResponse(college);
    }

    public CollegeResponse updateCollege(Long id, CollegeRequest request) {
        College college = collegeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("College not found"));

        college.setName(request.getName().trim());
        college.setCity(request.getCity().trim());

        return toResponse(collegeRepository.save(college));
    }

    public void deleteCollege(Long id) {
        if (!collegeRepository.existsById(id)) {
            throw new IllegalArgumentException("College not found");
        }
        collegeRepository.deleteById(id);
    }

    private CollegeResponse toResponse(College college) {
        return CollegeResponse.builder()
                .id(college.getId())
                .name(college.getName())
                .city(college.getCity())
                .build();
    }
}