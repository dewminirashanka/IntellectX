package com.example.viva.repository;

import com.example.viva.entity.CoinTransaction;
import com.example.viva.entity.CoinTransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CoinTransactionRepository extends JpaRepository<CoinTransaction, Long> {
    List<CoinTransaction> findByFromWalletIdOrToWalletId(Long fromWalletId, Long toWalletId);

    @Query("SELECT COUNT(ct) FROM CoinTransaction ct WHERE ct.toWallet.id = :walletId AND ct.type = :type AND ct.transactionDate > :date")
    long countByWalletIdAndTypeAndTransactionDateAfter(
            @Param("walletId") Long walletId,
            @Param("type") CoinTransactionType type,
            @Param("date") LocalDateTime date
    );
}
