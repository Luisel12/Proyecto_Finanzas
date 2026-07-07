import enum
import uuid

from sqlalchemy import (
    Column, String, Numeric, Date, DateTime,
    ForeignKey, Enum as SAEnum, func, text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database.connection import Base


class TransactionType(str, enum.Enum):
    income  = "income"
    expense = "expense"


class TransactionStatus(str, enum.Enum):
    completed = "completed"
    pending   = "pending"
    cancelled = "cancelled"


class TransactionCategory(str, enum.Enum):
    ingreso         = "Ingreso"
    vivienda        = "Vivienda"
    alimentacion    = "Alimentación"
    transporte      = "Transporte"
    entretenimiento = "Entretenimiento"
    salud           = "Salud"
    ahorros         = "Ahorros"
    inversion       = "Inversión"
    otros           = "Otros"


class Transaction(Base):
    __tablename__ = "transactions"

    id               = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id          = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    description      = Column(String(255), nullable=False)
    category         = Column(SAEnum(TransactionCategory, native_enum=False), nullable=False)
    amount           = Column(Numeric(12, 2), nullable=False)          # siempre positivo
    type             = Column(SAEnum(TransactionType, native_enum=False), nullable=False)
    transaction_date = Column(Date, nullable=False)
    status           = Column(SAEnum(TransactionStatus, native_enum=False), nullable=False, default=TransactionStatus.completed)
    created_at       = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    updated_at       = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="transactions")
