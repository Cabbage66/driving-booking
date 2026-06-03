package com.drivingbooking.driving_booking_backend.modules.media.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.modules.media.dto.MediaUploadResponse;
import java.io.IOException;
import java.net.URLConnection;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MediaService {
    private static final Set<String> ALLOWED_SCENES = Set.of("learning-cover", "learning-image", "learning-video", "question-image");
    private static final DateTimeFormatter NAME_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss", Locale.ROOT);

    private final Path uploadRoot = Paths.get(System.getProperty("user.dir"), "runtime-uploads").normalize();
    private final List<Path> readableUploadRoots = List.of(
            uploadRoot,
            Paths.get(System.getProperty("user.dir"), "..", "runtime-uploads").normalize());

    public MediaUploadResponse upload(String scene, MultipartFile file) {
        if (!ALLOWED_SCENES.contains(scene)) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "不支持的上传场景");
        }
        if (file == null || file.isEmpty()) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "上传文件不能为空");
        }

        String ext = extractExtension(file.getOriginalFilename());
        String fileName = NAME_TIME.format(LocalDateTime.now()) + "-" + UUID.randomUUID().toString().replace("-", "") + ext;
        Path targetDir = uploadRoot.resolve(scene).normalize();
        Path target = targetDir.resolve(fileName).normalize();
        ensureSafeTarget(targetDir, target);

        try {
            Files.createDirectories(targetDir);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw BusinessException.of(ErrorCode.SYSTEM_ERROR, "文件上传失败");
        }

        return MediaUploadResponse.builder()
                .scene(scene)
                .fileName(fileName)
                .contentType(file.getContentType())
                .size(file.getSize())
                .url("/api/v1/media/" + scene + "/" + fileName)
                .build();
    }

    public ResponseEntity<Resource> view(String scene, String fileName) {
        if (!ALLOWED_SCENES.contains(scene)) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "文件不存在");
        }
        Path target = resolveReadableTarget(scene, fileName);
        if (target == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "文件不存在");
        }

        Resource resource = new FileSystemResource(target);
        String contentType = probeContentType(target);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(fileName).build().toString())
                .contentType(MediaType.parseMediaType(contentType))
                .body(resource);
    }

    private void ensureSafeTarget(Path expectedDir, Path actualTarget) {
        if (!actualTarget.startsWith(expectedDir.normalize())) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "非法文件路径");
        }
    }

    private Path resolveReadableTarget(String scene, String fileName) {
        for (Path root : readableUploadRoots) {
            Path targetDir = root.resolve(scene).normalize();
            Path target = targetDir.resolve(fileName).normalize();
            ensureSafeTarget(targetDir, target);
            if (Files.exists(target) && Files.isRegularFile(target)) {
                return target;
            }
        }
        return null;
    }

    private String extractExtension(String originalFilename) {
        if (originalFilename == null) {
            return "";
        }
        int index = originalFilename.lastIndexOf('.');
        if (index < 0 || index == originalFilename.length() - 1) {
            return "";
        }
        return originalFilename.substring(index);
    }

    private String probeContentType(Path target) {
        try {
            String detected = Files.probeContentType(target);
            if (detected != null && !detected.isBlank()) {
                return detected;
            }
        } catch (IOException ignored) {
            // Fallback below.
        }
        String guessed = URLConnection.guessContentTypeFromName(target.getFileName().toString());
        return guessed == null || guessed.isBlank() ? MediaType.APPLICATION_OCTET_STREAM_VALUE : guessed;
    }
}
