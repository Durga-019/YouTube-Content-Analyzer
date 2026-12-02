from fastapi import APIRouter
from backend.config import settings

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("")
async def health_check():
    """Health check endpoint to verify backend service readiness."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "youtube_api_configured": bool(settings.YOUTUBE_API_KEY.strip())
    }
