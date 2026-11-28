"""
Custom Python Computer Vision Engine for HAR Web Solutions.
100% Local Execution — Consumes ZERO External API Quota.

Performs deterministic, high-fidelity computer vision analysis on client-uploaded
images, screenshots, mockups, logos, and wireframes using Python and PIL.
Extracts dimensions, color palettes, visual themes, edge density, layout types,
and architectural web design metrics.
"""

import io
import math
import logging
from typing import Dict, Any, Optional, List, Tuple
from PIL import Image, ImageStat, ImageFilter, ImageOps

logger = logging.getLogger("ai_image_analyzer")


class AIImageAnalyzerEngine:
    """
    Custom Python Computer Vision Engine.
    Operates 100% on local server compute without consuming external API quota.
    """

    def __init__(self):
        self.engine_name = "Custom Python Vision Engine (0 API Quota)"

    async def analyze_image(
        self,
        image_bytes: bytes,
        filename: str = "uploaded_image.png",
        mime_type: Optional[str] = None,
        user_prompt: str = ""
    ) -> Dict[str, Any]:
        """
        Runs comprehensive, local computer vision analysis on uploaded image bytes.
        Returns detailed structural insights for the Sales Manager Brain to use.
        """
        if not image_bytes or len(image_bytes) < 10:
            return {
                "engine": self.engine_name,
                "filename": filename,
                "success": False,
                "error": "Empty or corrupted image file.",
                "analysis_text": f"Image '{filename}' could not be decoded. File is empty or damaged."
            }

        try:
            with Image.open(io.BytesIO(image_bytes)) as raw_img:
                format_name = raw_img.format or (mime_type.split("/")[-1].upper() if mime_type else "IMAGE")
                mode = raw_img.mode
                width, height = raw_img.size
                file_size_kb = round(len(image_bytes) / 1024, 1)

                # Convert to RGB for universal color and edge analysis
                has_alpha = "A" in mode
                if has_alpha:
                    # Check if alpha is actually used (transparency present)
                    alpha = raw_img.getchannel("A")
                    min_alpha, max_alpha = alpha.getextrema()
                    is_transparent = min_alpha < 250
                    rgb_img = Image.new("RGB", raw_img.size, (255, 255, 255))
                    rgb_img.paste(raw_img, mask=alpha)
                else:
                    is_transparent = False
                    rgb_img = raw_img.convert("RGB")

                # 1. Aspect Ratio & Layout Classification
                aspect_ratio = round(width / max(height, 1), 2)
                layout_type, layout_desc = self._classify_layout(aspect_ratio, width, height, is_transparent)

                # 2. Color Palette & Luminance Analysis
                palette, avg_lum, theme, warmth = self._extract_color_metrics(rgb_img)

                # 3. Structural Complexity & Edge Density Analysis
                edge_density, complexity_label = self._analyze_edge_density(rgb_img)

                # 4. Generate Comprehensive Architectural Sales Report
                analysis_text = self._build_architectural_report(
                    filename=filename,
                    format_name=format_name,
                    width=width,
                    height=height,
                    aspect_ratio=aspect_ratio,
                    file_size_kb=file_size_kb,
                    is_transparent=is_transparent,
                    layout_type=layout_type,
                    layout_desc=layout_desc,
                    palette=palette,
                    avg_lum=avg_lum,
                    theme=theme,
                    warmth=warmth,
                    edge_density=edge_density,
                    complexity_label=complexity_label,
                    user_prompt=user_prompt
                )

                return {
                    "engine": self.engine_name,
                    "filename": filename,
                    "success": True,
                    "analysis_text": analysis_text,
                    "metadata": {
                        "format": format_name,
                        "width": width,
                        "height": height,
                        "aspect_ratio": aspect_ratio,
                        "size_kb": file_size_kb,
                        "layout_type": layout_type,
                        "theme": theme,
                        "dominant_palette": palette[:4],
                        "edge_density_pct": round(edge_density * 100, 1),
                        "complexity": complexity_label,
                        "has_transparency": is_transparent
                    }
                }

        except Exception as e:
            logger.error(f"Custom image analyzer failed on {filename}: {e}", exc_info=True)
            return {
                "engine": self.engine_name,
                "filename": filename,
                "success": False,
                "error": str(e),
                "analysis_text": f"Custom Vision Engine processed '{filename}' ({round(len(image_bytes)/1024, 1)} KB). Could not fully parse image structures."
            }

    def _classify_layout(
        self, 
        aspect_ratio: float, 
        width: int, 
        height: int, 
        is_transparent: bool
    ) -> Tuple[str, str]:
        """Classifies image archetype based on geometry and alpha channel."""
        if is_transparent and width <= 800 and height <= 800:
            return (
                "Brand Logo / Transparent Vector Asset",
                "High-resolution isolated asset with transparent alpha channel, ideal for site branding and navbar placement."
            )
        elif aspect_ratio >= 2.1:
            return (
                "Panoramic Website Hero Banner / Header Strip",
                "Ultra-wide visual format designed for prominent top-of-fold website headers or marketing carousels."
            )
        elif 1.25 <= aspect_ratio < 2.1:
            return (
                "Desktop Web Screen / UI Dashboard Mockup",
                f"Standard desktop viewport proportions ({width}x{height}, ~{aspect_ratio}:1), representing a desktop browser layout or application interface."
            )
        elif 0.85 <= aspect_ratio < 1.25:
            return (
                "Square Feature Card / Grid Asset / Social Mockup",
                f"Near-square geometry ({width}x{height}), typically used for e-commerce products, social media integrations, or testimonials."
            )
        elif 0.45 <= aspect_ratio < 0.85:
            return (
                "Mobile Viewport / Smartphone Screen Mockup",
                f"Vertical aspect ratio ({width}x{height}, ~{aspect_ratio}:1), matching modern smartphone screens (iOS/Android mobile viewport)."
            )
        else:
            return (
                "Full Long-Page Website Scroll / Infographic",
                f"Extended vertical composition ({width}x{height}), representing a complete multi-section landing page or marketing wireframe."
            )

    def _extract_color_metrics(self, rgb_img: Image.Image) -> Tuple[List[str], float, str, str]:
        """Extracts dominant hex palette, average luminance, UI theme, and color warmth."""
        # Downscale for ultra-fast deterministic color clustering
        thumb = rgb_img.resize((120, 120), Image.Resampling.LANCZOS)
        
        # Color quantization to top 6 dominant colors
        quantized = thumb.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
        palette_raw = quantized.getpalette()[:18]  # 6 colors * 3 (RGB)
        
        hex_colors = []
        r_sum, g_sum, b_sum = 0, 0, 0
        total_pixels = 0
        
        for i in range(0, len(palette_raw), 3):
            r = palette_raw[i]
            g = palette_raw[i+1]
            b = palette_raw[i+2]
            hex_code = f"#{r:02X}{g:02X}{b:02X}"
            if hex_code not in hex_colors:
                hex_colors.append(hex_code)

        # Average luminance across image
        stat = ImageStat.Stat(thumb)
        avg_r, avg_g, avg_b = stat.mean[0], stat.mean[1], stat.mean[2]
        avg_luminance = round((0.299 * avg_r) + (0.587 * avg_g) + (0.114 * avg_b), 1)

        # Theme classification
        if avg_luminance < 90:
            theme = "Modern Dark Mode UI (High-Tech / Premium Aesthetic)"
        elif avg_luminance > 175:
            theme = "Clean Minimalist Light Mode (High Readability / Corporate Aesthetic)"
        else:
            theme = "Balanced Vibrant Mode (Dynamic Contrast & Visual Hierarchy)"

        # Warmth classification
        if avg_r > avg_b + 18:
            warmth = "Warm Palette (Earthy / Energetic / Approachable Tones)"
        elif avg_b > avg_r + 18:
            warmth = "Cool Tech Palette (Trustworthy / Sleek / Professional Blue-Teal Tones)"
        else:
            warmth = "Balanced Neutral Palette (Modern Monochrome & Adaptive Grays)"

        return hex_colors, avg_luminance, theme, warmth

    def _analyze_edge_density(self, rgb_img: Image.Image) -> Tuple[float, str]:
        """Calculates edge density to measure UI component detail and wireframe structure."""
        # Convert to grayscale and downscale for rapid edge analysis
        gray = ImageOps.grayscale(rgb_img.resize((160, 160), Image.Resampling.BILINEAR))
        edges = gray.filter(ImageFilter.FIND_EDGES)
        
        # Calculate percentage of high-gradient edge pixels
        edge_data = edges.getdata()
        total_pixels = len(edge_data)
        edge_pixels = sum(1 for p in edge_data if p > 40)
        density = round(edge_pixels / max(total_pixels, 1), 3)

        if density >= 0.28:
            label = "High Structural Complexity (Dense UI / Dashboard / Multi-Section Wireframe)"
        elif density >= 0.14:
            label = "Medium UI Complexity (Landing Page Sections / Feature Cards / Navigation Elements)"
        else:
            label = "Clean Minimalist Layout (Spacious Typography / Hero Showcase / Low-Clutter Focus)"

        return density, label

    def _build_architectural_report(
        self,
        filename: str,
        format_name: str,
        width: int,
        height: int,
        aspect_ratio: float,
        file_size_kb: float,
        is_transparent: bool,
        layout_type: str,
        layout_desc: str,
        palette: List[str],
        avg_lum: float,
        theme: str,
        warmth: str,
        edge_density: float,
        complexity_label: str,
        user_prompt: str
    ) -> str:
        """Assembles a structured technical analysis report for the Senior Sales Manager Brain."""
        palette_str = ", ".join(palette[:5]) if palette else "Adaptive Web Colors"
        density_pct = round(edge_density * 100, 1)

        return (
            f"=== CUSTOM COMPUTER VISION ANALYSIS (0 API QUOTA USED) ===\n"
            f"• File Name: '{filename}' ({format_name}, {file_size_kb} KB)\n"
            f"• Geometry & Viewport: {width}x{height} px | Aspect Ratio: {aspect_ratio}:1\n"
            f"• Layout Classification: {layout_type}\n"
            f"  - Context: {layout_desc}\n"
            f"• Visual Theme & Lighting: {theme} (Luminance: {avg_lum}/255)\n"
            f"• Color Palette: {warmth}\n"
            f"  - Primary Hex Tones: {palette_str}\n"
            f"• Structural Complexity: {complexity_label} (Edge Density: {density_pct}%)\n"
            f"• Transparency: {'Alpha Channel Present (Clean Overlay Asset)' if is_transparent else 'Solid Opaque Canvas'}\n"
            f"• Client Inquiries: '{user_prompt or 'Evaluate this image and provide solution recommendations.'}'\n"
            f"• Engineering Recommendation: Ready for responsive frontend implementation using React, Tailwind CSS, and Vite. "
            f"Matches HAR Web Solutions high-converting architecture starting from $80."
        )


# Global singleton instance
ai_image_analyzer = AIImageAnalyzerEngine()
