package com.example.viva.repository;

import com.example.viva.entity.KnowledgePost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KnowledgePostRepository extends JpaRepository<KnowledgePost, Long> {
    List<KnowledgePost> findByPostType(String postType);
}