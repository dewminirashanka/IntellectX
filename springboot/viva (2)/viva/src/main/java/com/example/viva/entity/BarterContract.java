package com.example.viva.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "barter_contracts")
@Data
@NoArgsConstructor
public class BarterContract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposal_id", nullable = false, unique = true)
    private BarterProposal proposal;

    @Column(name = "total_time_credits", nullable = false)
    private double totalTimeCredits; // Total hours exchanged

    @Column(nullable = false, length = 20)
    private String status = "ONGOING"; // ONGOING, COMPLETED, DISPUTED

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @PrePersist
    protected void onCreate() {
        startDate = LocalDate.now();
    }
}