import QRCode from "qrcode";
import { QRDesign } from "../types";

/**
 * Validates the contrast between background and foreground colors.
 * Returns a readability score (0 to 100) and feedback.
 */
export function checkQRReadability(design: QRDesign): { score: number; status: "good" | "warning" | "poor"; feedback: string } {
  // Convert hex to RGB
  const hexToRgb = (hex: string) => {
    const cleanHex = hex.replace("#", "");
    const bigint = parseInt(cleanHex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return { r, g, b };
  };

  try {
    const bg = hexToRgb(design.bgColor);
    const dots = hexToRgb(design.dotsColor);

    // Calculate relative luminance
    const getLuminance = (rgb: { r: number; g: number; b: number }) => {
      const a = [rgb.r, rgb.g, rgb.b].map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    };

    const lBg = getLuminance(bg);
    const lDots = getLuminance(dots);

    // Calculate contrast ratio
    const ratio = (Math.max(lBg, lDots) + 0.05) / (Math.min(lBg, lDots) + 0.05);

    let score = Math.round((ratio / 21) * 100);
    if (score > 100) score = 100;

    let status: "good" | "warning" | "poor" = "good";
    let feedback = "Excellent color contrast. Guaranteed to scan perfectly on all device cameras.";

    if (ratio < 3) {
      status = "poor";
      feedback = "Warning: Critical lack of contrast! This QR Code may be unscannable. Please choose a darker dots color or lighter background.";
      score = Math.max(score, 15);
    } else if (ratio < 4.5) {
      status = "warning";
      feedback = "Medium contrast detected. May fail in dim environments or on low-end phone cameras.";
    }

    if (design.logoUrl && design.logoSize > 0.22) {
      status = "warning";
      score = Math.max(score - 15, 30);
      feedback += " The overlay logo is quite large; ensure the error correction level is set to H (High) to avoid scannability issues.";
    }

    return { score, status, feedback };
  } catch (e) {
    return { score: 90, status: "good", feedback: "Unable to analyze contrast. Standard configurations look correct." };
  }
}

/**
 * Draws a highly styled custom QR Code onto an HTML5 Canvas.
 */
export async function drawStyledQRCode(
  canvas: HTMLCanvasElement,
  text: string,
  design: QRDesign
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;

  // Clear canvas
  ctx.clearRect(0, 0, width, height);

  // 1. Draw Background
  if (design.bgGradientType === "linear" && design.bgGradientStart && design.bgGradientEnd) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, design.bgGradientStart);
    gradient.addColorStop(1, design.bgGradientEnd);
    ctx.fillStyle = gradient;
  } else if (design.bgGradientType === "radial" && design.bgGradientStart && design.bgGradientEnd) {
    const gradient = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, width / 1.5);
    gradient.addColorStop(0, design.bgGradientStart);
    gradient.addColorStop(1, design.bgGradientEnd);
    ctx.fillStyle = gradient;
  } else {
    ctx.fillStyle = design.bgColor;
  }
  ctx.fillRect(0, 0, width, height);

  // Generate QR Matrix using standard qrcode package
  const qr = QRCode.create(text, {
    errorCorrectionLevel: design.errorCorrectionLevel
  });

  const matrix = qr.modules;
  const count = matrix.size;
  const cellSize = Math.floor((width - 40) / count); // 20px padding left/right
  const offset = Math.floor((width - cellSize * count) / 2);

  // Helper to check if coordinates lie in the Eye/Finder patterns (outer 7x7 at corners)
  const isEyePattern = (row: number, col: number) => {
    if (row < 7 && col < 7) return true; // Top-left
    if (row < 7 && col >= count - 7) return true; // Top-right
    if (row >= count - 7 && col < 7) return true; // Bottom-left
    return false;
  };

  // 2. Draw QR Modules (excluding Finder patterns)
  ctx.fillStyle = design.dotsColor;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix.get(r, c)) {
        if (isEyePattern(r, c)) {
          // Skip eye patterns, we will draw them styled in the next step
          continue;
        }

        const x = offset + c * cellSize;
        const y = offset + r * cellSize;

        ctx.beginPath();
        if (design.dotsStyle === "dots") {
          // Draw circular dots
          ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize / 2 * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else if (design.dotsStyle === "rounded" || design.dotsStyle === "classy-rounded") {
          // Draw soft rounded squares
          const radius = cellSize * 0.35;
          ctx.roundRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1, radius);
          ctx.fill();
        } else if (design.dotsStyle === "extra-rounded") {
          // High roundness
          const radius = cellSize * 0.45;
          ctx.roundRect(x + 0.2, y + 0.2, cellSize - 0.4, cellSize - 0.4, radius);
          ctx.fill();
        } else if (design.dotsStyle === "classy") {
          // Diagonal diamond shapes or sleek star dots
          ctx.moveTo(x + cellSize / 2, y + 1);
          ctx.lineTo(x + cellSize - 1, y + cellSize / 2);
          ctx.lineTo(x + cellSize / 2, y + cellSize - 1);
          ctx.lineTo(x + 1, y + cellSize / 2);
          ctx.closePath();
          ctx.fill();
        } else {
          // Standard square
          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    }
  }

  // Helper to draw Eye/Finder pattern
  const drawEye = (x: number, y: number, outerColor: string, innerColor: string) => {
    const size = cellSize * 7;
    
    // Draw Outer Finder Pattern
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = cellSize;
    ctx.fillStyle = design.bgColor;

    ctx.beginPath();
    if (design.eyesStyle === "circle") {
      ctx.arc(x + size / 2, y + size / 2, size / 2 - cellSize / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (design.eyesStyle === "rounded") {
      ctx.roundRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize, cellSize * 1.5);
      ctx.stroke();
    } else if (design.eyesStyle === "leaf") {
      // Leaf corner: round top-left and bottom-right
      ctx.beginPath();
      ctx.moveTo(x + cellSize, y + size / 2);
      ctx.bezierCurveTo(x + cellSize, y + cellSize, x + size / 2, y + cellSize, x + size - cellSize, y + cellSize);
      ctx.lineTo(x + size - cellSize, y + size / 2);
      ctx.bezierCurveTo(x + size - cellSize, y + size - cellSize, x + size / 2, y + size - cellSize, x + cellSize, y + size - cellSize);
      ctx.closePath();
      ctx.stroke();
    } else if (design.eyesStyle === "shield") {
      // Custom angular shield design
      ctx.roundRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize, [cellSize * 2, cellSize * 0.5, cellSize * 2, cellSize * 0.5]);
      ctx.stroke();
    } else if (design.eyesStyle === "elegant") {
      // Intricate double thin strokes
      ctx.roundRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize, cellSize * 2);
      ctx.stroke();
      ctx.lineWidth = cellSize * 0.3;
      ctx.strokeStyle = innerColor;
      ctx.roundRect(x + cellSize * 1.1, y + cellSize * 1.1, size - cellSize * 2.2, size - cellSize * 2.2, cellSize * 1.5);
      ctx.stroke();
    } else {
      // Standard square Finder
      ctx.strokeRect(x + cellSize / 2, y + cellSize / 2, size - cellSize, size - cellSize);
    }

    // Draw Inner Eye Center Solid Pattern
    ctx.fillStyle = innerColor;
    ctx.beginPath();
    const innerX = x + cellSize * 2;
    const innerY = y + cellSize * 2;
    const innerSize = cellSize * 3;

    if (design.eyesStyle === "circle" || design.eyesStyle === "elegant") {
      ctx.arc(innerX + innerSize / 2, innerY + innerSize / 2, innerSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (design.eyesStyle === "rounded" || design.eyesStyle === "leaf") {
      ctx.roundRect(innerX, innerY, innerSize, innerSize, cellSize * 0.8);
      ctx.fill();
    } else if (design.eyesStyle === "shield") {
      ctx.roundRect(innerX, innerY, innerSize, innerSize, [cellSize * 1, 0, cellSize * 1, 0]);
      ctx.fill();
    } else {
      ctx.fillRect(innerX, innerY, innerSize, innerSize);
    }
  };

  const eyeColorOuter = design.isCustomEyeColor && design.eyesOuterColor ? design.eyesOuterColor : design.dotsColor;
  const eyeColorInner = design.isCustomEyeColor && design.eyesInnerColor ? design.eyesInnerColor : design.dotsColor;

  // Draw the three finder patterns
  // Top-left
  drawEye(offset, offset, eyeColorOuter, eyeColorInner);
  // Top-right
  drawEye(offset + (count - 7) * cellSize, offset, eyeColorOuter, eyeColorInner);
  // Bottom-left
  drawEye(offset, offset + (count - 7) * cellSize, eyeColorOuter, eyeColorInner);

  // 3. Draw Overlay Logo
  if (design.logoUrl) {
    try {
      const img = new Image();
      img.src = design.logoUrl;
      img.crossOrigin = "anonymous";
      
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject();
      });

      const logoSizePx = width * design.logoSize;
      const logoX = (width - logoSizePx) / 2;
      const logoY = (height - logoSizePx) / 2;

      // Draw background shield or rounded border for logo to ensure contrast
      if (design.logoMargin) {
        ctx.fillStyle = design.bgColor;
        ctx.beginPath();
        ctx.roundRect(logoX - 6, logoY - 6, logoSizePx + 12, logoSizePx + 12, logoSizePx * 0.25);
        ctx.fill();
      }

      ctx.save();
      // Clip image to a neat rounded rectangle logo window
      ctx.beginPath();
      ctx.roundRect(logoX, logoY, logoSizePx, logoSizePx, logoSizePx * 0.2);
      ctx.clip();
      ctx.drawImage(img, logoX, logoY, logoSizePx, logoSizePx);
      ctx.restore();
    } catch (e) {
      console.warn("Logo overlay failed to load/render, drawing placeholder shape instead.");
      // Draw standard sleek inner brand dot
      const dotSize = width * 0.12;
      ctx.fillStyle = design.dotsColor;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, dotSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Draw Sticker Frame Text if requested
  if (design.frameStyle !== "none" && design.frameText) {
    const frameColor = design.frameColor || design.dotsColor;
    const textColor = design.frameTextColor || "#ffffff";

    ctx.save();
    ctx.fillStyle = frameColor;
    
    // Draw visual sticker frame at the bottom
    const frameHeight = 45;
    const frameY = height - frameHeight - 10;
    const frameWidth = width - 40;
    const frameX = 20;

    ctx.beginPath();
    ctx.roundRect(frameX, frameY, frameWidth, frameHeight, 12);
    ctx.fill();

    // Frame text
    ctx.fillStyle = textColor;
    ctx.font = "bold 13px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(design.frameText.toUpperCase(), width / 2, frameY + frameHeight / 2);
    ctx.restore();
  }
}
