from __future__ import annotations

from typing import Any

from app.compression.huffman import build_huffman_codes, huffman_decompress
from app.compression.lz78 import lz78_compress, lz78_decompress
from app.compression.lzw import lzw_compress, lzw_decompress
from app.compression.rle import rle_compress, rle_decompress
from app.compression.shannon_fano import build_shannon_fano_codes, shannon_fano_decompress
from app.compression.registry import get_supported_algorithms


def _normalize_algorithm(name: str) -> str:
    normalized = name.lower()
    if normalized not in get_supported_algorithms():
        supported = ", ".join(get_supported_algorithms())
        raise ValueError(f"Unsupported algorithm '{name}'. Supported: {supported}")
    return normalized


def _normalize_lz78_payload(payload: Any) -> list[tuple[int, str]]:
    if not isinstance(payload, list):
        raise ValueError("Invalid LZ78 payload")

    normalized: list[tuple[int, str]] = []
    for item in payload:
        if (
            not isinstance(item, (list, tuple))
            or len(item) != 2
            or not isinstance(item[0], int)
            or not isinstance(item[1], str)
        ):
            raise ValueError("Invalid LZ78 payload")
        normalized.append((item[0], item[1]))
    return normalized


def _normalize_lzw_payload(payload: Any) -> list[int]:
    if not isinstance(payload, list) or not all(isinstance(item, int) for item in payload):
        raise ValueError("Invalid LZW payload")
    return payload


def compress_with_artifact(text: str, algorithm: str) -> dict[str, Any]:
    algo = _normalize_algorithm(algorithm)

    if algo == "rle":
        payload = rle_compress(text)
        metadata: dict[str, Any] = {}
    elif algo == "lzw":
        payload = lzw_compress(text)
        metadata = {}
    elif algo == "lz78":
        payload = [[idx, char] for idx, char in lz78_compress(text)]
        metadata = {}
    elif algo == "huffman":
        codebook = build_huffman_codes(text)
        payload = "".join(codebook[ch] for ch in text)
        metadata = {"codebook": codebook}
    elif algo == "shannon_fano":
        codebook = build_shannon_fano_codes(text)
        payload = "".join(codebook[ch] for ch in text)
        metadata = {"codebook": codebook}
    else:
        raise ValueError(f"Unsupported algorithm '{algorithm}'")

    return {
        "version": "1.0",
        "algorithm": algo,
        "compressed_payload": payload,
        "metadata": metadata,
    }


def decompress_artifact(algorithm: str, payload: Any, metadata: dict[str, Any] | None = None) -> str:
    algo = _normalize_algorithm(algorithm)
    meta = metadata or {}

    if algo == "rle":
        if not isinstance(payload, str):
            raise ValueError("Invalid RLE payload")
        return rle_decompress(payload)

    if algo == "lzw":
        return lzw_decompress(_normalize_lzw_payload(payload))

    if algo == "lz78":
        return lz78_decompress(_normalize_lz78_payload(payload))

    if algo in {"huffman", "shannon_fano"}:
        if not isinstance(payload, str):
            raise ValueError("Invalid bitstream payload")
        codebook = meta.get("codebook")
        if not isinstance(codebook, dict):
            raise ValueError("Missing or invalid codebook metadata")
        safe_codebook = {str(k): str(v) for k, v in codebook.items()}

        if algo == "huffman":
            return huffman_decompress(payload, safe_codebook)

        return shannon_fano_decompress(payload, safe_codebook)

    raise ValueError(f"Unsupported algorithm '{algorithm}'")