from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.models.transaction import TransactionType
from app.models.user import User
from app.schemas.transaction import (
    BalanceSummary,
    TransactionCreate,
    TransactionResponse,
    TransactionUpdate,
    MonthlyChartItem,
    CategoryChartItem,
)
from app.services.transaction_service import TransactionService

router = APIRouter(prefix="/transactions", tags=["Transactions"])


# ---------------------------------------------------------------------------
# Summary  (antes de /{tx_id} para evitar conflicto de rutas)
# ---------------------------------------------------------------------------

@router.get("/summary", response_model=BalanceSummary)
def get_summary(
    month: Optional[int] = Query(None, ge=1, le=12, description="Mes (1-12)"),
    year:  Optional[int] = Query(None, ge=2000,     description="Año"),
    db:    Session       = Depends(get_db),
    current_user: User   = Depends(get_current_user),
):
    """Retorna el balance, total de ingresos y gastos del usuario."""
    return TransactionService.get_summary(
        db, current_user.id, month=month, year=year
    )


# ---------------------------------------------------------------------------
# Chart endpoints  (antes de /{tx_id} para evitar conflicto de rutas)
# ---------------------------------------------------------------------------

@router.get("/chart/monthly", response_model=list[MonthlyChartItem])
def chart_monthly(
    months: int = Query(6, ge=1, le=24, description="Cuántos meses hacia atrás"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retorna ingresos y gastos mensuales para los últimos N meses."""
    return TransactionService.get_monthly_chart(db, current_user.id, months=months)


@router.get("/chart/categories", response_model=list[CategoryChartItem])
def chart_categories(
    month: Optional[int] = Query(None, ge=1, le=12),
    year:  Optional[int] = Query(None, ge=2000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retorna gastos agrupados por categoría para el periodo indicado."""
    return TransactionService.get_category_chart(db, current_user.id, month=month, year=year)


# ---------------------------------------------------------------------------
# CRUD
# ---------------------------------------------------------------------------

@router.get("/", response_model=list[TransactionResponse])
def list_transactions(
    tx_type: Optional[TransactionType] = Query(None, alias="type", description="income | expense"),
    month:   Optional[int]             = Query(None, ge=1, le=12),
    year:    Optional[int]             = Query(None, ge=2000),
    skip:    int                       = Query(0,    ge=0),
    limit:   int                       = Query(50,   ge=1, le=200),
    db:      Session                   = Depends(get_db),
    current_user: User                 = Depends(get_current_user),
):
    """Lista las transacciones del usuario con filtros opcionales."""
    return TransactionService.get_all(
        db, current_user.id,
        tx_type=tx_type, month=month, year=year,
        skip=skip, limit=limit,
    )


@router.post("/", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(
    data:         TransactionCreate,
    db:           Session = Depends(get_db),
    current_user: User    = Depends(get_current_user),
):
    """Crea una nueva transacción (ingreso o gasto)."""
    return TransactionService.create(db, current_user.id, data)


@router.get("/{tx_id}", response_model=TransactionResponse)
def get_transaction(
    tx_id:        UUID,
    db:           Session = Depends(get_db),
    current_user: User    = Depends(get_current_user),
):
    """Obtiene una transacción por su ID."""
    tx = TransactionService.get_one(db, current_user.id, tx_id)
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transacción no encontrada")
    return tx


@router.patch("/{tx_id}", response_model=TransactionResponse)
def update_transaction(
    tx_id:        UUID,
    data:         TransactionUpdate,
    db:           Session = Depends(get_db),
    current_user: User    = Depends(get_current_user),
):
    """Actualiza campos específicos de una transacción."""
    tx = TransactionService.get_one(db, current_user.id, tx_id)
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transacción no encontrada")
    return TransactionService.update(db, tx, data)


@router.delete("/{tx_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    tx_id:        UUID,
    db:           Session = Depends(get_db),
    current_user: User    = Depends(get_current_user),
):
    """Elimina una transacción."""
    tx = TransactionService.get_one(db, current_user.id, tx_id)
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transacción no encontrada")
    TransactionService.delete(db, tx)
