package com.example.viva.repository;

import com.example.viva.entity.PostAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PostAnswerRepository extends JpaRepository<PostAnswer, Long> {
    List<PostAnswer> findByPostId(Long postId);
}