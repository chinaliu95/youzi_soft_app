from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models import Task, User
from app.schemas import TaskCreate, TaskPatch, TaskRead


router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead])
def list_tasks(status: Optional[str] = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[Task]:
    query = select(Task).where(Task.user_id == user.id).order_by(Task.created_at.desc())
    if status:
        query = query.where(Task.status == status)
    return list(db.scalars(query))


@router.post("", response_model=TaskRead)
def create_task(payload: TaskCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Task:
    task = Task(user_id=user.id, **payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/{task_id}", response_model=TaskRead)
def patch_task(task_id: str, payload: TaskPatch, user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> Task:
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task
