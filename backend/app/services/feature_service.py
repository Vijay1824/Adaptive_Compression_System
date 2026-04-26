"""
Feature extraction service.

Extracts 12 statistical features from text content in a single efficient pass.
These features are used both for ML model input and for the dashboard display.
"""

from app.utils.entropy import calculate_entropy
from app.utils.stats import repetition_score, symbol_diversity, avg_token_length


TRAINING_FEATURE_COLUMNS = [
    "entropy",
    "repetition_score",
    "symbol_diversity",
    "avg_token_length",
    "text_length",
    "unique_char_count",
    "unique_ratio",
    "whitespace_ratio",
    "digit_ratio",
    "alpha_ratio",
    "punctuation_ratio",
    "line_count",
]


def extract_features(text: str) -> dict:
    """Extract all statistical features from text in a single pass."""
    text_length = len(text)

    if not text_length:
        return {col: 0.0 for col in TRAINING_FEATURE_COLUMNS}

    # Single-pass character classification
    whitespace_count = 0
    digit_count = 0
    alpha_count = 0
    punctuation_count = 0
    newline_count = 0
    unique_chars = set()

    for char in text:
        unique_chars.add(char)
        if char == "\n":
            newline_count += 1
            whitespace_count += 1
        elif char.isspace():
            whitespace_count += 1
        elif char.isdigit():
            digit_count += 1
        elif char.isalpha():
            alpha_count += 1
        else:
            punctuation_count += 1

    unique_char_count = len(unique_chars)

    return {
        "entropy": calculate_entropy(text),
        "repetition_score": repetition_score(text),
        "symbol_diversity": symbol_diversity(text),
        "avg_token_length": avg_token_length(text),
        "text_length": text_length,
        "unique_char_count": unique_char_count,
        "unique_ratio": round(unique_char_count / text_length, 4),
        "whitespace_ratio": round(whitespace_count / text_length, 4),
        "digit_ratio": round(digit_count / text_length, 4),
        "alpha_ratio": round(alpha_count / text_length, 4),
        "punctuation_ratio": round(punctuation_count / text_length, 4),
        "line_count": newline_count + 1,
    }