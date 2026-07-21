package com.example.viva.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "wallets")
@Data
@NoArgsConstructor
public class Wallet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "balance_coins")
    private double balanceCoins = 5.0;

    @Column(name = "locked_coins")
    private double lockedCoins = 0.0;

    @Column(name = "total_earned")
    private double totalEarned = 0.0;

    @Column(name = "total_spent")
    private double totalSpent = 0.0;

    // Coin Inflation Control fields
    @Column(name = "daily_non_teaching_earnings")
    private double dailyNonTeachingEarnings = 0.0;

    @Column(name = "last_earning_date")
    private LocalDate lastEarningDate;

    // Backward compatibility helper methods
    public double getBalanceCredits() {
        return this.balanceCoins;
    }

    public void setBalanceCredits(double balanceCredits) {
        this.balanceCoins = balanceCredits;
    }

    public double getLockedCredits() {
        return this.lockedCoins;
    }

    public void setLockedCredits(double lockedCredits) {
        this.lockedCoins = lockedCredits;
    }
}
