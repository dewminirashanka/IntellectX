package com.example.viva.repository;

import com.example.viva.entity.PostVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PostVoteRepository extends JpaRepository<PostVote, Long> {
    Optional<PostVote> findByUserIdAndPostId(Long userId, Long postId);
    Optional<PostVote> findByUserIdAndAnswerId(Long userId, Long answerId);
}