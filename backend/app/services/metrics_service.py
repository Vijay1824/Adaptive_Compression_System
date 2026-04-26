"""
Compression metrics calculation service.

Computes original size, compressed size, compression ratio, and space saving
for any compression output format (strings, int lists, tuple lists).
"""

import math
import time
from typing import Callable


def _estimate_list_payload_size(values: list) -> int:
    """Estimate byte size of list-based compression outputs."""
    if not values:
        return 0

    # LZW-style: list of integer codes
    if all(isinstance(item, int) for item in values):
        max_code = max(values)
        bytes_per_code = max(1, math.ceil(max_code.bit_length() / 8))
        return len(values) * bytes_per_code

    # LZ78-style: list of (index, char) tuples
    if all(isinstance(item, (tuple, list)) and len(item) == 2 for item in values):
        total = 0
        for index, char in values:
            index_bits = max(1, int(index).bit_length())
            total += math.ceil(index_bits / 8)
            total += len(str(char).encode("utf-8"))
        return total

    return len(str(values).encode("utf-8"))


def calculate_metrics(original: str, compressed):
    """Calculate compression metrics for a given output."""
    original_size = len(original.encode("utf-8"))

    if isinstance(compressed, list):
        compressed_size = _estimate_list_payload_size(compressed)
    else:
        compressed_size = len(str(compressed).encode("utf-8"))

    ratio = round(compressed_size / original_size, 4) if original_size else 0
    space_saving = round(1.0 - ratio, 4) if original_size else 0

    return {
        "original_size": original_size,
        "compressed_size": compressed_size,
        "compression_ratio": ratio,
        "space_saving": space_saving,
    }


def timed_compression(
    text: str, compressor: Callable
) -> dict:
    """Run compression with timing and return metrics + output."""
    start = time.perf_counter()
    output = compressor(text)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)

    metrics = calculate_metrics(text, output)
    metrics["compression_time_ms"] = elapsed_ms

    return {**metrics, "_output": output}