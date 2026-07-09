from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Company, User
from app.schemas import CompanyCreate, CompanyRead


router = APIRouter(prefix="/companies", tags=["companies"])


@router.get("", response_model=list[CompanyRead])
def list_companies(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Company]:
    return list(db.scalars(select(Company).where(Company.owner_id == user.id).order_by(Company.created_at.desc())))


@router.post("", response_model=CompanyRead)
def create_company(payload: CompanyCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Company:
    company = Company(owner_id=user.id, name=payload.name, tax_no=payload.tax_no, region=payload.region)
    db.add(company)
    db.commit()
    db.refresh(company)
    return company
