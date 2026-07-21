package com.example.viva.service;

import com.example.viva.entity.BarterContract;
import com.example.viva.entity.CoinTransaction;
import com.example.viva.entity.CoinTransactionType;
import com.example.viva.entity.Wallet;
import com.example.viva.exception.InsufficientCreditsException;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.repository.CoinTransactionRepository;
import com.example.viva.repository.WalletRepository;
import com.example.viva.entity.NotificationType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class WalletService {

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private CoinTransactionRepository transactionRepository;

    @Autowired
    private OtpService otpService;

    @Autowired
    private SystemNotificationService notificationService;

    private static final double MAX_DAILY_NON_TEACHING_EARNINGS = 2.0;

    /**
     * Get wallet balance for a user.
     */
    /**
     * User ID ekata adala wallet eka DB eken ganna function eka
     */
    public Wallet getWalletByUserId(Long userId) {
        return walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user ID: " + userId));
    }

    /**
     * 1. Credits Lock (Escrow Mechanism)
     * Session request ekak yauyama learner ge coins hold / lock karana function eka
     */
    @Transactional // Transaction ekak athule wadak karන්න
    public void lockCredits(Long userId, double amount) {
        // User ge wallet eka DB eken gannawa
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Time Wallet not found for user ID: " + userId));

        // Balance eka athida kiyala check karannawa
        if (wallet.getBalanceCoins() < amount) {
            throw new InsufficientCreditsException(
                    "Insufficient Time-Credits! Required: " + amount);
        }

        // Active balance coins වලින් adu karala, lockedCoins walata එකතු කර DB eke save karannawa
        wallet.setBalanceCoins(wallet.getBalanceCoins() - amount);
        wallet.setLockedCoins(wallet.getLockedCoins() + amount);
        walletRepository.save(wallet); // Wallet update karannawa
    }

    /**
     * 2. Credits Release (Double-Entry Ledger)
     * Session eka iwara unama locked coins learner gen adu wela teacher ge balance ekata ekathu wena function eka
     */
    @Transactional
    public void releaseCredits(BarterContract contract) {
        Long senderId = contract.getProposal().getSender().getId(); // Learner (Student) ID eka
        Long receiverId = contract.getProposal().getReceiver().getId(); // Teacher ID eka
        double amount = contract.getTotalTimeCredits(); // Transfer wenda thiyena coins gana

        Wallet senderWallet = walletRepository.findByUserId(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender wallet not found."));
        Wallet receiverWallet = walletRepository.findByUserId(receiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver wallet not found."));

        // Learner ge locked coins walin adu karala totalSpent wadi karannawa
        senderWallet.setLockedCoins(senderWallet.getLockedCoins() - amount);
        senderWallet.setTotalSpent(senderWallet.getTotalSpent() + amount);

        // Teacher ge active balance ekata එකතු කරලා totalEarned wadi karannawa
        receiverWallet.setBalanceCoins(receiverWallet.getBalanceCoins() + amount);
        receiverWallet.setTotalEarned(receiverWallet.getTotalEarned() + amount);

        // Wallets deka DB eke update karannawa
        walletRepository.save(senderWallet);
        walletRepository.save(receiverWallet);

        // Audit Log (ගනුදෙනු සටහන) - CoinTransaction record ekak DB eke save karannawa
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(senderWallet); // Coin eka adu una wallet eka
        transaction.setToWallet(receiverWallet); // Coin eka labunu wallet eka
        transaction.setContract(contract);
        transaction.setAmount(amount);
        transaction.setType(CoinTransactionType.BARTER_REWARD);
        transactionRepository.save(transaction);
    }

    /**
     * 3. OTP-Verified Coin Transfer between users.
     * User kenek thawa user kenekta OTP verification ekak ekka direct coins yawanawa
     */
    @Transactional
    public void transferCoins(Long fromUserId, Long toUserId, double amount,
                              String otpCode, String description) {
        // OTP eka valid da kiyala verify karagannawa
        boolean otpValid = otpService.verifyOtp(fromUserId, otpCode, "COIN_TRANSFER");
        if (!otpValid) {
            throw new IllegalArgumentException("Invalid or expired OTP code.");
        }

        Wallet fromWallet = walletRepository.findByUserId(fromUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Sender wallet not found."));
        Wallet toWallet = walletRepository.findByUserId(toUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver wallet not found."));

        // Balance thiyenawada check karannawa
        if (fromWallet.getBalanceCoins() < amount) {
            throw new InsufficientCreditsException(
                    "Insufficient balance! Available: " + fromWallet.getBalanceCoins());
        }

        // Direct transfer: Yawanaka kenagen adu karala, labana kenata ekathu karannawa
        fromWallet.setBalanceCoins(fromWallet.getBalanceCoins() - amount);
        fromWallet.setTotalSpent(fromWallet.getTotalSpent() + amount);
        
        toWallet.setBalanceCoins(toWallet.getBalanceCoins() + amount);
        toWallet.setTotalEarned(toWallet.getTotalEarned() + amount);

        walletRepository.save(fromWallet);
        walletRepository.save(toWallet);

        // Transaction history eකේ save karannawa
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(fromWallet);
        transaction.setToWallet(toWallet);
        transaction.setAmount(amount);
        transaction.setType(CoinTransactionType.PEER_TRANSFER);
        transactionRepository.save(transaction);

        try {
            // Notification dekak yawanawa yawanaka kenata සහ labana kenata
            notificationService.createNotification(
                fromWallet.getUser(),
                "Coins Sent Successfully",
                "You have successfully transferred " + amount + " coins to " + toWallet.getUser().getUsername(),
                NotificationType.COIN
            );
            notificationService.createNotification(
                toWallet.getUser(),
                "Coins Received",
                "You have received " + amount + " coins from " + fromWallet.getUser().getUsername(),
                NotificationType.COIN
            );
        } catch (Exception e) {
            System.err.println("Error creating transfer notifications: " + e.getMessage());
        }
    }

    /**
     * 4. Non-Teaching Rewards (System ekෙන් aluthen coins generate karala dena function eka)
     * Used for: SIGNUP_BONUS, KNOWLEDGE_REWARD, BADGE_REWARD, etc.
     */
    @Transactional
    public boolean awardNonTeachingCredits(Long userId, double amount, String transactionType) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user ID: " + userId));

        LocalDate today = LocalDate.now();

        // Aluth dawasak nam daily counter eka reset karannawa
        if (wallet.getLastEarningDate() == null || !wallet.getLastEarningDate().equals(today)) {
            wallet.setDailyNonTeachingEarnings(0.0);
            wallet.setLastEarningDate(today);
        }

        // System eken aluthen coins create karala wallet balance ekata ekathu karannawa
        wallet.setBalanceCoins(wallet.getBalanceCoins() + amount);
        wallet.setDailyNonTeachingEarnings(wallet.getDailyNonTeachingEarnings() + amount);
        wallet.setTotalEarned(wallet.getTotalEarned() + amount);
        walletRepository.save(wallet);

        // Transaction audit log (System eken dena nisa fromWallet eka null wenawa)
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(null);
        transaction.setToWallet(wallet);
        transaction.setAmount(amount);
        transaction.setType(CoinTransactionType.valueOf(transactionType));
        transactionRepository.save(transaction);

        try {
            notificationService.createNotification(
                wallet.getUser(),
                "Coins Awarded",
                "You were awarded " + amount + " coins for: " + transactionType,
                NotificationType.COIN
            );
        } catch (Exception e) {
            System.err.println("Error creating award notification: " + e.getMessage());
        }

        return true;
    }

    /**
     * Wallet ID ekata adala transaction history eka DB eken ganna function eka
     */
    public java.util.List<CoinTransaction> getTransactionsByWalletId(Long walletId) {
        return transactionRepository.findByFromWalletIdOrToWalletId(walletId, walletId);
    }

    /**
     * Admin ta මුළු system එකේම සියලුම transactions ganna function eka
     */
    public java.util.List<CoinTransaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    /**
     * 6. Buy Coins with Real Money
     * Salli dila aluthen coins buy karaddi system eken user ge wallet ekata aluthen coins add wena function eka
     */
    @Transactional
    public void buyCoins(Long userId, double amount, String paymentMethodId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user ID: " + userId));

        // Buy karapu amount eka wallet eke balance coins walata ekathu karannawa
        wallet.setBalanceCoins(wallet.getBalanceCoins() + amount);
        wallet.setTotalEarned(wallet.getTotalEarned() + amount);
        walletRepository.save(wallet); // DB save karannawa

        // Transaction log eka DB eke PURCHASE type ekෙන් save karannawa
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(null); // System eken mint wena nisa fromWallet null
        transaction.setToWallet(wallet);
        transaction.setAmount(amount);
        transaction.setType(CoinTransactionType.PURCHASE);
        transactionRepository.save(transaction);

        try {
            notificationService.createNotification(
                wallet.getUser(),
                "Coins Purchased",
                "You successfully purchased " + amount + " coins.",
                NotificationType.COIN
            );
        } catch (Exception e) {
            System.err.println("Error creating purchase notification: " + e.getMessage());
        }
    }
}
