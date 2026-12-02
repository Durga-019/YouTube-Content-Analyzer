from fastapi import APIRouter, HTTPException, status
from backend.models.schemas import AnalyzeRequest, AnalysisResponse
from backend.services.pipeline_service import run_full_analysis_pipeline
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analyze", tags=["Analyze"])

@router.post("", response_model=AnalysisResponse, status_code=status.HTTP_200_OK)
async def analyze_video(request: AnalyzeRequest):
    """
    Analyze YouTube video via URL:
    Extracts metadata, transcripts, comments, and applies the full multilingual NLP pipeline.
    """
    try:
        results = run_full_analysis_pipeline(request)
        return results
    except ValueError as e:
        logger.error(f"Validation error in analyze_video: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in analyze_video: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while analyzing the YouTube video: {str(e)}"
        )
