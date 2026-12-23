package com.tavern.api.infrastructure.upload;

import com.tavern.api.common.ApiResponse;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/uploads")
public class UploadController {

  private final Path uploadDir;

  public UploadController(@Value("${tavern.upload.dir:./uploads}") String dir) {
    this.uploadDir = Paths.get(dir).toAbsolutePath().normalize();
    try {
      Files.createDirectories(this.uploadDir);
    } catch (IOException e) {
      throw new RuntimeException("Cannot create upload directory: " + uploadDir, e);
    }
  }

  @PostMapping("/image")
  public ApiResponse<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
    if (file.isEmpty()) {
      return ApiResponse.fail("文件为空");
    }

    String contentType = file.getContentType();
    if (contentType == null || !contentType.startsWith("image/")) {
      return ApiResponse.fail("只允许上传图片文件");
    }

    String originalName = file.getOriginalFilename();
    String ext = "";
    if (originalName != null && originalName.contains(".")) {
      ext = originalName.substring(originalName.lastIndexOf("."));
    }
    String filename = UUID.randomUUID().toString() + ext;

    try {
      Path target = uploadDir.resolve(filename);
      file.transferTo(target);
      String url = "/uploads/file/" + filename;
      return ApiResponse.ok(Map.of("url", url, "filename", filename));
    } catch (IOException e) {
      return ApiResponse.fail("上传失败: " + e.getMessage());
    }
  }

  @GetMapping("/file/{filename}")
  public ResponseEntity<Resource> getFile(@PathVariable String filename) {
    Path filePath = uploadDir.resolve(filename).normalize();
    if (!filePath.startsWith(uploadDir)) {
      return ResponseEntity.badRequest().build();
    }
    Resource resource = new FileSystemResource(filePath);
    if (!resource.exists()) {
      return ResponseEntity.notFound().build();
    }
    String contentType;
    try {
      contentType = Files.probeContentType(filePath);
    } catch (IOException e) {
      contentType = "application/octet-stream";
    }
    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(contentType != null ? contentType : "image/png"))
        .body(resource);
  }
}
