package project.ShareSpace.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "colleges",
        uniqueConstraints = @UniqueConstraint(columnNames = {"name", "city"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class College {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String city;
}