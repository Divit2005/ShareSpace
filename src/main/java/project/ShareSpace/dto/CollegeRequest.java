package project.ShareSpace.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CollegeRequest {

    @NotBlank(message = "College name is required")
    private String name;

    @NotBlank(message = "City is required")
    private String city;
}