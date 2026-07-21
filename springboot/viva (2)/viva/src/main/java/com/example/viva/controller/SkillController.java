package com.example.viva.controller;

import com.example.viva.entity.Skill;
import com.example.viva.service.SkillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/skills")
public class SkillController {

    @Autowired
    private SkillService skillService;

    /**
     * Get all skills.
     * URL: GET http://localhost:8080/api/skills
     */
    @GetMapping
    public ResponseEntity<List<Skill>> getAllSkills() {
        List<Skill> skills = skillService.getAllSkills();
        return ResponseEntity.ok(skills);
    }

    /**
     * Get skill by ID.
     * URL: GET http://localhost:8080/api/skills/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<Skill> getSkillById(@PathVariable Long id) {
        Skill skill = skillService.getSkillById(id);
        return ResponseEntity.ok(skill);
    }

    /**
     * Get skills by category.
     * URL: GET http://localhost:8080/api/skills/category/{category}
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Skill>> getSkillsByCategory(@PathVariable String category) {
        List<Skill> skills = skillService.getSkillsByCategory(category);
        return ResponseEntity.ok(skills);
    }

    /**
     * Create a new skill.
     * URL: POST http://localhost:8080/api/skills
     */
    @PostMapping
    public ResponseEntity<Skill> createSkill(@RequestBody Skill skill) {
        Skill createdSkill = skillService.createSkill(skill);
        return new ResponseEntity<>(createdSkill, HttpStatus.CREATED);
    }

    /**
     * Update an existing skill.
     * URL: PUT http://localhost:8080/api/skills/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<Skill> updateSkill(@PathVariable Long id, @RequestBody Skill skillDetails) {
        Skill updatedSkill = skillService.updateSkill(id, skillDetails);
        return ResponseEntity.ok(updatedSkill);
    }

    /**
     * Delete a skill by its ID.
     * URL: DELETE http://localhost:8080/api/skills/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSkill(@PathVariable Long id) {
        skillService.deleteSkill(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Approve a pending skill.
     * URL: PUT http://localhost:8080/api/v1/skills/{id}/approve
     */
    @PutMapping("/{id}/approve")
    public ResponseEntity<Skill> approveSkill(@PathVariable Long id) {
        Skill approvedSkill = skillService.approveSkill(id);
        return ResponseEntity.ok(approvedSkill);
    }
}
