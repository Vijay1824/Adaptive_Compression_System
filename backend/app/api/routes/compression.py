from fastapi import APIRouter, HTTPException
from app.compression.registry import get_algorithm_catalog
from app.schemas.request import CompressionRequest, DecompressionRequest
from app.services.codec_service import compress_with_artifact, decompress_artifact
from app.services.compression_service import execute_compression
from app.services.metrics_service import calculate_metrics

router = APIRouter()


@router.get("/algorithms")
def list_algorithms():
    catalog = get_algorithm_catalog()
    return {
        "algorithms": catalog,
        "count": len(catalog)
    }


@router.post("/compress")
def compress_file(request: CompressionRequest):
    try:
        compressed = execute_compression(request.text, request.algorithm)
        artifact = compress_with_artifact(request.text, request.algorithm)

        metrics = calculate_metrics(request.text, compressed)

        return {
            "algorithm": request.algorithm,
            "compressed_output": str(compressed)[:300],
            "metrics": metrics,
            "compressed_artifact": artifact
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/decompress")
def decompress_file(request: DecompressionRequest):
    try:
        text = decompress_artifact(
            request.algorithm,
            request.compressed_payload,
            request.metadata,
        )

        return {
            "algorithm": request.algorithm,
            "decompressed_text": text,
            "preview": text[:300],
            "size_bytes": len(text.encode("utf-8")),
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))