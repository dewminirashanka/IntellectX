package com.example.viva.controller;

import com.example.viva.entity.Resource;
import com.example.viva.dto.ResourceUploadRewardResponse;
import com.example.viva.service.ResourceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/resources")
public class ResourceController {

    @Autowired
    private ResourceService resourceService;

    /**
     * Upload resource and earn coin reward (limited to 2 non-teaching rewards daily).
     * URL: POST http://localhost:8080/api/v1/resources/upload
     * Content-Type: multipart/form-data
     */
    @PostMapping("/upload")
    public ResponseEntity<ResourceUploadRewardResponse> uploadResource(
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("file") MultipartFile file) {

        ResourceUploadRewardResponse response = resourceService.uploadResource(userId, title, file);
        return ResponseEntity.ok(response);
    }

    /**
     * List all uploaded resources.
     * URL: GET http://localhost:8080/api/v1/resources
     */
    @GetMapping
    public ResponseEntity<List<Resource>> getAllResources() {
        List<Resource> resources = resourceService.getAllResources();
        return ResponseEntity.ok(resources);
    }
}
