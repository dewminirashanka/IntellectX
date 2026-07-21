package com.example.viva.service;

import com.example.viva.entity.KnowledgePost;
import com.example.viva.entity.PostAnswer;
import com.example.viva.entity.PostVote;
import com.example.viva.entity.User;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.repository.KnowledgePostRepository;
import com.example.viva.repository.PostAnswerRepository;
import com.example.viva.repository.PostVoteRepository;
import com.example.viva.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class KnowledgeService {

    @Autowired
    private KnowledgePostRepository postRepository;

    @Autowired
    private PostAnswerRepository answerRepository;

    @Autowired
    private PostVoteRepository voteRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * 1. Add a Question or Article (Post) to the system
     */
    public KnowledgePost createPost(Long authorId, String title, String content, String postType) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found. ID: " + authorId));

        KnowledgePost post = new KnowledgePost();
        post.setAuthor(author);
        post.setTitle(title);
        post.setContent(content);
        post.setPostType(postType); // QUESTION or ARTICLE

        return postRepository.save(post);
    }

    /**
     * 2. Submit an answer to a question
     */
    public PostAnswer createAnswer(Long postId, Long userId, String content) {
        KnowledgePost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. ID: " + postId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found. ID: " + userId));

        PostAnswer answer = new PostAnswer();
        answer.setPost(post);
        answer.setUser(user);
        answer.setContent(content);

        return answerRepository.save(answer);
    }

    /**
     * 3. Upvote/Downvote a Post and modify the Reputation Score
     * (Algorithmic Logic)
     */
    @Transactional
    public void votePost(Long userId, Long postId, String voteType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        KnowledgePost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found."));

        User author = post.getAuthor(); // The author of the post

        // Check if the user has already voted on this post
        Optional<PostVote> existingVote = voteRepository.findByUserIdAndPostId(userId, postId);

        if (existingVote.isPresent()) {
            PostVote vote = existingVote.get();
            // If it's the same vote, cancel the vote
            if (vote.getVoteType().equalsIgnoreCase(voteType)) {
                voteRepository.delete(vote);
                adjustReputation(author, voteType, true); // Revert the reputation to its previous state
            } else {
                // If changing the vote (Upvote to Downvote or vice versa)
                vote.setVoteType(voteType);
                voteRepository.save(vote);
                adjustReputation(author, voteType, false); // Dynamic Update
            }
        } else {
            // Adding a new vote
            PostVote newVote = new PostVote();
            newVote.setUser(user);
            newVote.setPost(post);
            newVote.setVoteType(voteType);
            voteRepository.save(newVote);

            adjustReputation(author, voteType, false);
        }
    }

    // Internal Method to increase or decrease the Reputation Score
    private void adjustReputation(User author, String voteType, boolean isUndo) {
        int modifier = voteType.equalsIgnoreCase("UPVOTE") ? 10 : -5; // +10 for Upvote, -5 for Downvote
        if (isUndo) {
            modifier = -modifier; // Reverse the score when undoing
        }
        author.setReputationScore(author.getReputationScore() + modifier);
        userRepository.save(author);
    }

    @Autowired
    private WalletService walletService;

    /**
     * Accept an answer as the best answer.
     * Rewarding the answerer with 1 coin (non-teaching reward inflation capped).
     */
    @Transactional
    public PostAnswer acceptBestAnswer(Long answerId, Long currentUserId) {
        PostAnswer answer = answerRepository.findById(answerId)
                .orElseThrow(() -> new ResourceNotFoundException("Answer not found. ID: " + answerId));

        KnowledgePost post = answer.getPost();

        // Check author authorization
        if (!post.getAuthor().getId().equals(currentUserId)) {
            throw new IllegalArgumentException("Only the author of the question can accept the best answer.");
        }

        // Check if question already has an accepted answer
        boolean alreadyHasAccepted = answerRepository.findByPostId(post.getId())
                .stream().anyMatch(PostAnswer::isAccepted);
        if (alreadyHasAccepted) {
            throw new IllegalStateException("This question already has an accepted best answer.");
        }

        answer.setAccepted(true);
        PostAnswer savedAnswer = answerRepository.save(answer);

        // Reward the answerer (non-teaching)
        User answerer = answer.getUser();
        walletService.awardNonTeachingCredits(answerer.getId(), 1.0, "RESOURCE_UPLOAD_REWARD"); // Maps to non-teaching type

        return savedAnswer;
    }

    public java.util.List<KnowledgePost> getAllQuestions() {
        return postRepository.findByPostType("QUESTION");
    }

    public java.util.List<PostAnswer> getAnswersForPost(Long postId) {
        return answerRepository.findByPostId(postId);
    }

    public KnowledgePost getPostById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. ID: " + id));
    }
}