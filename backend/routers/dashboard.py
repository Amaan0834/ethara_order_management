from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.session import get_db
from schemas.schemas import DashboardOut
from services.services import get_dashboard_data

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("", response_model=DashboardOut)
def get_dashboard(db: Session = Depends(get_db)):
    return get_dashboard_data(db)
