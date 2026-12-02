from fastapi import APIRouter, HTTPException, status
from typing import List, Dict, Any
from backend.models.schemas import HistoryItem
from backend.database.db import get_history_records, get_history_record_by_id, delete_history_record

router = APIRouter(prefix="/history", tags=["History"])

@router.get("", response_model=List[HistoryItem])
async def list_history(limit: int = 50):
    """Retrieve list of saved video analysis records."""
    records = get_history_records(limit=limit)
    return records

@router.get("/{record_id}")
async def get_history_detail(record_id: int):
    """Retrieve detailed record for a specific analysis entry."""
    record = get_history_record_by_id(record_id)
    if not record:
        raise HTTPException(status_code=404, detail=f"History record with ID {record_id} not found.")
    return record

@router.delete("/{record_id}", status_code=status.HTTP_200_OK)
async def remove_history(record_id: int):
    """Delete a saved analysis history record."""
    success = delete_history_record(record_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"History record with ID {record_id} not found or could not be deleted.")
    return {"status": "success", "message": f"Record {record_id} deleted successfully."}
