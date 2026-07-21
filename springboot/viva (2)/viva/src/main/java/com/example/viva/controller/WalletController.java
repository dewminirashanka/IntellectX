package com.example.viva.controller;

import com.example.viva.entity.BarterContract;
import com.example.viva.entity.Wallet;
import com.example.viva.entity.User;
import com.example.viva.entity.CoinTransaction;
import com.example.viva.service.WalletService;
import com.example.viva.repository.BarterContractRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.entity.Skill;
import com.example.viva.repository.SkillRepository;
import com.example.viva.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

// IntellectX Wallet Controller - Escrow Releases, P2P Transfers, Buy Coins, and Non-Teaching Rewards
@RestController
@RequestMapping("/api/v1/wallet")
public class WalletController {

    @Autowired
    private WalletService walletService;

    @Autowired
    private BarterContractRepository contractRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    /**
     * 1. Release locked Credits after the contract is completed.
     * Barter Contract eka iwara wela OTP eka verified unama locked coins teacher ge wallet ekata release karana API eka.
     * URL: POST /api/v1/wallet/release/{contractId}
     */
    @PostMapping("/release/{contractId}")
    public ResponseEntity<String> releaseCredits(@PathVariable("contractId") Long contractId) {
        // DB eken Contract eka hoya gannawa
        BarterContract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found. ID: " + contractId));

        // WalletService eka haraha coins unlocked wela Teacher ge active balance ekata එකතු වෙනවා
        walletService.releaseCredits(contract);

        // Update contract status to COMPLETED and make skills available again (Status eka COMPLETED karayi)
        contract.setStatus("COMPLETED");
        contractRepository.save(contract);

        if (contract.getProposal() != null) {
            if (contract.getProposal().getRequestedSkill() != null) {
                Skill reqSkill = contract.getProposal().getRequestedSkill();
                reqSkill.setAvailabilityStatus("Available"); // Skill eka aye 'Available' karayi
                skillRepository.save(reqSkill);
            }
            if (contract.getProposal().getOfferedSkill() != null) {
                Skill offSkill = contract.getProposal().getOfferedSkill();
                offSkill.setAvailabilityStatus("Available");
                skillRepository.save(offSkill);
            }
        }

        return ResponseEntity.ok("Time-Credits successfully released!");
    }

    /**
     * 2. Fetch user wallet details.
     * URL: GET http://localhost:8080/api/v1/wallet/user/{userId}
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<Wallet> getWalletByUserId(@PathVariable Long userId) {
        Wallet wallet = walletService.getWalletByUserId(userId);
        return ResponseEntity.ok(wallet);
    }

    /**
     * 3. Peer-to-peer token transfer.
     * URL: POST http://localhost:8080/api/v1/wallet/transfer
     * Body: { "toUserId": 2, "amount": 10.0, "otpCode": "123456", "description": "Gift" }
     */
    @PostMapping("/transfer")
    public ResponseEntity<Map<String, String>> transferCoins(
            @RequestBody Map<String, Object> request,
            Principal principal) {
        
        User fromUser = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));

        Long toUserId = Long.valueOf(request.get("toUserId").toString());
        double amount = Double.parseDouble(request.get("amount").toString());
        String otpCode = request.get("otpCode").toString();
        String description = request.getOrDefault("description", "").toString();

        walletService.transferCoins(fromUser.getId(), toUserId, amount, otpCode, description);
        return ResponseEntity.ok(Map.of("message", "Coins transferred successfully!"));
    }

    /**
     * 4. Fetch the authenticated user's wallet.
     * URL: GET http://localhost:8080/api/v1/wallet
     */
    @GetMapping
    public ResponseEntity<Wallet> getMyWallet(Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));
        Wallet wallet = walletService.getWalletByUserId(user.getId());
        return ResponseEntity.ok(wallet);
    }

    /**
     * 5. Fetch the authenticated user's transaction history.
     * URL: GET http://localhost:8080/api/v1/wallet/transactions
     */
    @GetMapping("/transactions")
    public ResponseEntity<java.util.List<CoinTransaction>> getMyTransactions(Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));
        if ("admin".equals(user.getUsername())) {
            return ResponseEntity.ok(walletService.getAllTransactions());
        }
        Wallet wallet = walletService.getWalletByUserId(user.getId());
        java.util.List<CoinTransaction> transactions = walletService.getTransactionsByWalletId(wallet.getId());
        return ResponseEntity.ok(transactions);
    }

    /**
     * 6. Buy Coins with real money (simulated)
     * URL: POST http://localhost:8080/api/v1/wallet/{userId}/buy-coins
     * Body: { "amount": 5.0, "paymentMethodId": "tok_visa" }
     */
    @PostMapping("/{userId}/buy-coins")
    public ResponseEntity<Map<String, String>> buyCoins(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request,
            Principal principal) {
        
        // Verify the logged-in user is purchasing for themselves
        User loggedInUser = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));
        
        if (!loggedInUser.getId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only purchase coins for your own wallet."));
        }

        double amount = Double.parseDouble(request.get("amount").toString());
        String paymentMethodId = request.getOrDefault("paymentMethodId", "mock_payment").toString();

        walletService.buyCoins(userId, amount, paymentMethodId);
        return ResponseEntity.ok(Map.of("message", "Successfully purchased " + amount + " coins!"));
    }
}