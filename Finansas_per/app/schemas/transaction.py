from decimal import Decimal
from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.transaction import TransactionCategory, TransactionStatus, TransactionType


# ---------------------------------------------------------------------------
# Request schemas
# ---------------------------------------------------------------------------

class TransactionCreate(BaseModel):
    description:      str               = Field(..., min_length=1, max_length=255)
    category:         TransactionCategory
    amount:           Decimal           = Field(..., gt=0, description="Monto siempre positivo; el tipo determina ingreso/gasto")
    type:             TransactionType
    transaction_date: date
    status:           TransactionStatus = TransactionStatus.completed


class TransactionUpdate(BaseModel):
    description:      Optional[str]                = Field(None, min_length=1, max_length=255)
    category:         Optional[TransactionCategory] = None
    amount:           Optional[Decimal]             = Field(None, gt=0)
    type:             Optional[TransactionType]     = None
    transaction_date: Optional[date]                = None
    status:           Optional[TransactionStatus]   = None


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------

class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:               UUID
    user_id:          UUID
    description:      str
    category:         TransactionCategory
    amount:           Decimal
    type:             TransactionType
    transaction_date: date
    status:           TransactionStatus
    created_at:       datetime
    updated_at:       Optional[datetime] = None


class BalanceSummary(BaseModel):
    total_income:   Decimal
    total_expenses: Decimal
    balance:        Decimal
    savings_rate:   float   # porcentaje de ahorro sobre los ingresos
    transaction_count: int


class MonthlyChartItem(BaseModel):
    month:    int
    year:     int
    income:   Decimal
    expenses: Decimal


class CategoryChartItem(BaseModel):
    category: str
    amount:   Decimal
    pct:      float
