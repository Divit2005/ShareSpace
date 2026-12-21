package project.ShareSpace.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String name;
    private Long collegeId;
    private String collegeName;
    private String email;
    private String department;
    private Integer yearOfStudy;
}