package com.example.viva.service;

import com.example.viva.entity.CoinTransaction;
import com.example.viva.entity.CoinTransactionType;
import com.example.viva.entity.Resource;
import com.example.viva.entity.User;
import com.example.viva.entity.Wallet;
import com.example.viva.repository.CoinTransactionRepository;
import com.example.viva.repository.ResourceRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.repository.WalletRepository;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.dto.ResourceUploadRewardResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ResourceService {

    @Autowired
    private ResourceRepository resourceRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private CoinTransactionRepository coinTransactionRepository;

    private static final int MAX_DAILY_NON_TEACHING_REWARDS = 2;

    /**
     * Reward user for uploading a resource using MultipartFile, with coin inflation control (limit 2/day).
     */
    @Transactional
    public ResourceUploadRewardResponse uploadResource(Long userId, String title, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        // Clean filename and resolve path
        String fileName = StringUtils.cleanPath(file.getOriginalFilename());
        String fileUrl = "";
        try {
            Path uploadPath = Paths.get("uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Create unique file name to avoid collision
            String uniqueFileName = System.currentTimeMillis() + "_" + fileName;
            Path filePath = uploadPath.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // This path will be served as static resource or direct download link
            fileUrl = "/uploads/" + uniqueFileName;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file. Error: " + e.getMessage(), e);
        }

        // Save the resource upload (always allowed)
        Resource resource = new Resource();
        resource.setUploader(user);
        resource.setTitle(title);
        resource.setFileUrl(fileUrl);
        resourceRepository.save(resource);

        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found for user: " + userId));

        // Start of today
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();

        // Count non-teaching rewards (RESOURCE_UPLOAD_REWARD & SIGNUP_BONUS) received today
        long uploadRewardsToday = coinTransactionRepository.countByWalletIdAndTypeAndTransactionDateAfter(
                wallet.getId(), CoinTransactionType.RESOURCE_UPLOAD_REWARD, startOfToday);
        long signupRewardsToday = coinTransactionRepository.countByWalletIdAndTypeAndTransactionDateAfter(
                wallet.getId(), CoinTransactionType.SIGNUP_BONUS, startOfToday);

        long totalNonTeachingRewardsToday = uploadRewardsToday + signupRewardsToday;

        if (totalNonTeachingRewardsToday >= MAX_DAILY_NON_TEACHING_REWARDS) {
            return new ResourceUploadRewardResponse(
                    true,
                    "Resource uploaded successfully, but daily reward limit reached (max 2 non-teaching rewards). No coin was rewarded.",
                    true
            );
        }

        // Issue coin (1.0)
        wallet.setBalanceCoins(wallet.getBalanceCoins() + 1.0);
        wallet.setTotalEarned(wallet.getTotalEarned() + 1.0);
        walletRepository.save(wallet);

        // Save CoinTransaction
        CoinTransaction transaction = new CoinTransaction();
        transaction.setFromWallet(null); // System reward
        transaction.setToWallet(wallet);
        transaction.setAmount(1.0);
        transaction.setType(CoinTransactionType.RESOURCE_UPLOAD_REWARD);
        coinTransactionRepository.save(transaction);

        return new ResourceUploadRewardResponse(
                true,
                "Resource uploaded successfully! 1 coin has been rewarded to your wallet.",
                false
        );
    }

    /**
     * Retrieve all uploaded resources.
     */
    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }
}
