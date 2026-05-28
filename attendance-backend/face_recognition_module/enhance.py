import cv2
import numpy as np

def enhance_brightness(image):
    """
    Fixes dark/dim images using CLAHE (Contrast Limited Adaptive Histogram Equalization)
    Works much better than simple brightness increase.
    Optimized for low light environments as requested.
    """
    # Convert to LAB color space
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)

    # Apply CLAHE only on the L (lightness) channel
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    l_enhanced = clahe.apply(l)

    # Merge back and convert to BGR
    enhanced_lab = cv2.merge([l_enhanced, a, b])
    enhanced_image = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)

    return enhanced_image

def is_low_light(image):
    """Check if image is dark (average brightness below threshold)"""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    avg_brightness = np.mean(gray)
    return avg_brightness < 80     # below 80 = dark image
