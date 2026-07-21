package com.example.viva.controller;

import com.example.viva.entity.KnowledgePost;
import com.example.viva.entity.PostAnswer;
import com.example.viva.entity.User;
import com.example.viva.repository.UserRepository;
import com.example.viva.service.KnowledgeService;
import com.example.viva.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/knowledge")
public class KnowledgeController {

    @Autowired
    private KnowledgeService knowledgeService;

    @Autowired
    private UserRepository userRepository;

    /**
     * Get all questions.
     * URL: GET http://localhost:8080/api/v1/knowledge/questions
     */
    @GetMapping("/questions")
    public ResponseEntity<List<KnowledgePost>> getAllQuestions() {
        return ResponseEntity.ok(knowledgeService.getAllQuestions());
    }

    /**
     * Get question details by ID.
     * URL: GET http://localhost:8080/api/v1/knowledge/questions/{id}
     */
    @GetMapping("/questions/{id}")
    public ResponseEntity<KnowledgePost> getQuestionById(@PathVariable Long id) {
        return ResponseEntity.ok(knowledgeService.getPostById(id));
    }

    /**
     * Get answers for a question.
     * URL: GET http://localhost:8080/api/v1/knowledge/questions/{postId}/answers
     */
    @GetMapping("/questions/{postId}/answers")
    public ResponseEntity<List<PostAnswer>> getAnswersForQuestion(@PathVariable Long postId) {
        return ResponseEntity.ok(knowledgeService.getAnswersForPost(postId));
    }

    /**
     * Post a new question.
     * URL: POST http://localhost:8080/api/v1/knowledge/questions
     * Body: { "title": "Question Title", "content": "Question Content" }
     */
    @PostMapping("/questions")
    public ResponseEntity<KnowledgePost> postQuestion(
            @RequestBody Map<String, Object> request,
            Principal principal) {
        User author = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Author not found."));

        String title = request.get("title").toString();
        String content = request.get("content").toString();

        KnowledgePost post = knowledgeService.createPost(author.getId(), title, content, "QUESTION");
        return new ResponseEntity<>(post, HttpStatus.CREATED);
    }

    /**
     *  Post a new answer.
     * URL: POST http://localhost:8080/api/v1/knowledge/questions/{postId}/answers
     * Body: { "content": "Answer Content" }
     */
    @PostMapping("/questions/{postId}/answers")
    public ResponseEntity<PostAnswer> postAnswer(
            @PathVariable Long postId,
            @RequestBody Map<String, Object> request,
            Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));

        String content = request.get("content").toString();

        PostAnswer answer = knowledgeService.createAnswer(postId, user.getId(), content);
        return new ResponseEntity<>(answer, HttpStatus.CREATED);
    }

    /**
     *  Accept best answer.
     * URL: POST http://localhost:8080/api/v1/knowledge/answers/{answerId}/accept
     */
    @PostMapping("/answers/{answerId}/accept")
    public ResponseEntity<PostAnswer> acceptBestAnswer(
            @PathVariable Long answerId,
            Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in user not found."));

        PostAnswer answer = knowledgeService.acceptBestAnswer(answerId, user.getId());
        return ResponseEntity.ok(answer);
    }

    /**
     * Legacy parameters-based Post creation
     */
    @PostMapping("/post")
    public ResponseEntity<KnowledgePost> createPost(
            @RequestParam("authorId") Long authorId,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam("type") String postType) {

        KnowledgePost post = knowledgeService.createPost(authorId, title, content, postType);
        return new ResponseEntity<>(post, HttpStatus.CREATED);
    }

    /**
     * Legacy parameter-based Answer creation
     */
    @PostMapping("/post/{postId}/answer")
    public ResponseEntity<PostAnswer> createAnswer(
            @PathVariable("postId") Long postId,
            @RequestParam("userId") Long userId,
            @RequestParam("content") String content) {

        PostAnswer answer = knowledgeService.createAnswer(postId, userId, content);
        return new ResponseEntity<>(answer, HttpStatus.CREATED);
    }

    /**
     * Legacy parameter-based voting
     */
    @PostMapping("/post/{postId}/vote")
    public ResponseEntity<String> votePost(
            @PathVariable("postId") Long postId,
            @RequestParam("userId") Long userId,
            @RequestParam("type") String voteType) {

        knowledgeService.votePost(userId, postId, voteType);
        return ResponseEntity.ok("Your vote has been successfully recorded!");
    }
}