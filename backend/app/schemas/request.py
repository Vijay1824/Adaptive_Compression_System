from pydantic import BaseModel
from pydantic import Field
from pydantic import field_validator
from typing import Any

from app.compression.registry import get_supported_algorithms


class CompressionRequest(BaseModel):
    text: str
    algorithm: str

    @field_validator("algorithm")
    @classmethod
    def validate_algorithm(cls, value: str) -> str:
        normalized = value.lower()
        if normalized not in get_supported_algorithms():
            supported = ", ".join(get_supported_algorithms())
            raise ValueError(f"Unsupported algorithm '{value}'. Supported: {supported}")
        return normalized


class DecompressionRequest(BaseModel):
    algorithm: str
    compressed_payload: Any
    metadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("algorithm")
    @classmethod
    def validate_algorithm(cls, value: str) -> str:
        normalized = value.lower()
        if normalized not in get_supported_algorithms():
            supported = ", ".join(get_supported_algorithms())
            raise ValueError(f"Unsupported algorithm '{value}'. Supported: {supported}")
        return normalized