package project.ShareSpace.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import project.ShareSpace.entity.College;

import java.util.List;

public interface CollegeRepository extends JpaRepository<College, Long> {
    boolean existsByNameIgnoreCaseAndCityIgnoreCase(String name, String city);
    List<College> findByCityIgnoreCase(String city);
    List<College> findByNameContainingIgnoreCase(String keyword);
}