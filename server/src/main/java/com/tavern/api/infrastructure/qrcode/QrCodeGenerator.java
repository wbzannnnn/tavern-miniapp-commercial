package com.tavern.api.infrastructure.qrcode;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import org.springframework.stereotype.Component;

@Component
public class QrCodeGenerator {

  private static final int WIDTH = 400;
  private static final int HEIGHT = 400;
  private static final String FORMAT = "PNG";

  public String generateBase64Qr(String text) {
    try {
      QRCodeWriter writer = new QRCodeWriter();
      BitMatrix matrix = writer.encode(text, BarcodeFormat.QR_CODE, WIDTH, HEIGHT);
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      MatrixToImageWriter.writeToStream(matrix, FORMAT, out);
      byte[] bytes = out.toByteArray();
      return "data:image/png;base64," + Base64.getEncoder().encodeToString(bytes);
    } catch (Exception e) {
      throw new RuntimeException("二维码生成失败: " + e.getMessage());
    }
  }

  public String generateTableQrImage(String tableNo) {
    String scene = "tableNo=" + tableNo;
    return generateBase64Qr(scene);
  }
}
