from collections.abc import Callable

from app.compression.huffman import huffman_compress
from app.compression.lz78 import lz78_compress
from app.compression.lzw import lzw_compress
from app.compression.rle import rle_compress
from app.compression.shannon_fano import shannon_fano_compress


CompressionCallable = Callable[[str], object]


ALGORITHM_REGISTRY: dict[str, CompressionCallable] = {
    "rle": rle_compress,
    "huffman": huffman_compress,
    "lzw": lzw_compress,
    "lz78": lz78_compress,
    "shannon_fano": shannon_fano_compress,
}


ALGORITHM_NOTES: dict[str, str] = {
    "rle": "Great for highly repetitive sequences.",
    "huffman": "Entropy coding tuned for skewed symbol frequencies.",
    "lzw": "Dictionary coding with strong general-purpose behavior.",
    "lz78": "Lightweight dictionary coder suitable for structured text.",
    "shannon_fano": "Lightweight prefix coding based on sorted frequencies.",
}


def get_supported_algorithms() -> list[str]:
    return sorted(ALGORITHM_REGISTRY.keys())


def get_algorithm_callable(algorithm: str) -> CompressionCallable:
    normalized = algorithm.lower()
    if normalized not in ALGORITHM_REGISTRY:
        supported = ", ".join(get_supported_algorithms())
        raise ValueError(f"Unsupported algorithm '{algorithm}'. Supported: {supported}")
    return ALGORITHM_REGISTRY[normalized]


def get_algorithm_catalog() -> list[dict[str, str]]:
    return [
        {"name": name, "note": ALGORITHM_NOTES.get(name, "")}
        for name in get_supported_algorithms()
    ]