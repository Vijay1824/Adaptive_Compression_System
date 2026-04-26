"""
Compression benchmarking and execution service.

Runs all registered algorithms against input text, collects timing
and ratio metrics, and identifies the best performer.
"""

from app.compression.registry import get_algorithm_callable, get_supported_algorithms
from app.services.metrics_service import timed_compression


def benchmark_compression(text: str):
    """Benchmark all algorithms and return metrics + winner."""
    results = {}

    for algorithm in get_supported_algorithms():
        compressor = get_algorithm_callable(algorithm)
        timed = timed_compression(text, compressor)
        timed.pop("_output", None)
        results[algorithm] = timed

    winner = min(
        results,
        key=lambda algo: results[algo]["compression_ratio"],
    )

    return results, winner


def execute_compression(text: str, algorithm: str):
    """Execute a single compression algorithm and return raw output."""
    compressor = get_algorithm_callable(algorithm)
    return compressor(text)