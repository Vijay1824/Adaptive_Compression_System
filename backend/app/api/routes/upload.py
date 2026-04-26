from fastapi import APIRouter, UploadFile, File, HTTPException
import logging
from app.services.file_service import process_uploaded_file
from app.schemas.response import FileUploadResponse

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/health")
def health_check():
    return {"status": "ok"}


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(file: UploadFile = File(...)):
    try:
        result = await process_uploaded_file(file)
        return result

    except ValueError as e:
        logger.warning("Upload rejected: %s", str(e))
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        logger.exception("Unexpected upload error")
        raise HTTPException(status_code=500, detail=str(e))