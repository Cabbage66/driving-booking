package com.drivingbooking.driving_booking_backend.modules.media.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.modules.media.dto.MediaUploadResponse;
import com.drivingbooking.driving_booking_backend.modules.media.service.MediaService;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class MediaController {
    private final MediaService mediaService;

    public MediaController(MediaService mediaService) {
        this.mediaService = mediaService;
    }

    @PostMapping("/admin/media/upload")
    public ApiResponse<MediaUploadResponse> upload(
            @RequestParam String scene,
            @RequestParam("file") MultipartFile file) {
        return ApiResponse.success(mediaService.upload(scene, file), RequestContext.getRequestId());
    }

    @GetMapping("/media/{scene}/{fileName:.+}")
    public ResponseEntity<Resource> view(
            @PathVariable String scene,
            @PathVariable String fileName) {
        return mediaService.view(scene, fileName);
    }
}
