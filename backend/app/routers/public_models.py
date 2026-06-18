from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.model_version import ModelVersion
from app.schemas.admin import ModelVersionResponse

router = APIRouter(prefix="/api/models", tags=["Public - Model AI"])


@router.get("/active", response_model=ModelVersionResponse)
def get_active_model(db: Session = Depends(get_db)):
    model = db.query(ModelVersion).filter(ModelVersion.status == "active").first()
    if not model:
        raise HTTPException(status_code=404, detail="Tidak ada model aktif")
    return model
