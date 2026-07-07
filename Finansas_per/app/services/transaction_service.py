from decimal import Decimal
from typing import Optional
from uuid import UUID
from collections import defaultdict
from datetime import date

from sqlalchemy import extract
from sqlalchemy.orm import Session

from app.models.transaction import Transaction, TransactionType, TransactionStatus
from app.schemas.transaction import (
    TransactionCreate, TransactionUpdate, BalanceSummary,
    MonthlyChartItem, CategoryChartItem,
)


class TransactionService:

    # ------------------------------------------------------------------
    # CRUD
    # ------------------------------------------------------------------

    @staticmethod
    def create(db: Session, user_id: UUID, data: TransactionCreate) -> Transaction:
        tx = Transaction(
            user_id=user_id,
            description=data.description,
            category=data.category,
            amount=data.amount,
            type=data.type,
            transaction_date=data.transaction_date,
            status=data.status,
        )
        db.add(tx)
        db.commit()
        db.refresh(tx)
        return tx

    @staticmethod
    def get_all(
        db:      Session,
        user_id: UUID,
        *,
        tx_type:  Optional[TransactionType] = None,
        month:    Optional[int]             = None,
        year:     Optional[int]             = None,
        skip:     int                       = 0,
        limit:    int                       = 50,
    ) -> list[Transaction]:
        query = db.query(Transaction).filter(Transaction.user_id == user_id)

        if tx_type:
            query = query.filter(Transaction.type == tx_type)
        if month:
            query = query.filter(extract("month", Transaction.transaction_date) == month)
        if year:
            query = query.filter(extract("year", Transaction.transaction_date) == year)

        return (
            query.order_by(Transaction.transaction_date.desc(), Transaction.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    @staticmethod
    def get_one(db: Session, user_id: UUID, tx_id: UUID) -> Optional[Transaction]:
        return (
            db.query(Transaction)
            .filter(Transaction.id == tx_id, Transaction.user_id == user_id)
            .first()
        )

    @staticmethod
    def update(db: Session, tx: Transaction, data: TransactionUpdate) -> Transaction:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(tx, field, value)
        db.commit()
        db.refresh(tx)
        return tx

    @staticmethod
    def delete(db: Session, tx: Transaction) -> None:
        db.delete(tx)
        db.commit()

    # ------------------------------------------------------------------
    # Balance / Summary
    # ------------------------------------------------------------------

    @staticmethod
    def get_summary(
        db:      Session,
        user_id: UUID,
        *,
        month: Optional[int] = None,
        year:  Optional[int] = None,
    ) -> BalanceSummary:
        query = db.query(Transaction).filter(Transaction.user_id == user_id)

        if month:
            query = query.filter(extract("month", Transaction.transaction_date) == month)
        if year:
            query = query.filter(extract("year", Transaction.transaction_date) == year)

        transactions = query.all()

        total_income   = sum(t.amount for t in transactions if t.type == TransactionType.income)
        total_expenses = sum(t.amount for t in transactions if t.type == TransactionType.expense)
        balance        = total_income - total_expenses
        savings_rate   = round(float(balance / total_income * 100), 2) if total_income > 0 else 0.0

        return BalanceSummary(
            total_income=Decimal(total_income),
            total_expenses=Decimal(total_expenses),
            balance=Decimal(balance),
            savings_rate=savings_rate,
            transaction_count=len(transactions),
        )

    # ------------------------------------------------------------------
    # Chart helpers
    # ------------------------------------------------------------------

    @staticmethod
    def get_monthly_chart(
        db:      Session,
        user_id: UUID,
        *,
        months: int = 6,
    ) -> list[MonthlyChartItem]:
        today = date.today()
        y, m = today.year, today.month
        result = []
        for i in range(months - 1, -1, -1):
            month_offset  = m - i
            target_year   = y + (month_offset - 1) // 12
            target_month  = ((month_offset - 1) % 12) + 1
            rows = (
                db.query(Transaction)
                .filter(
                    Transaction.user_id == user_id,
                    extract("month", Transaction.transaction_date) == target_month,
                    extract("year",  Transaction.transaction_date) == target_year,
                    Transaction.status != TransactionStatus.cancelled,
                )
                .all()
            )
            income   = sum(t.amount for t in rows if t.type == TransactionType.income)
            expenses = sum(t.amount for t in rows if t.type == TransactionType.expense)
            result.append(MonthlyChartItem(
                month=target_month,
                year=target_year,
                income=Decimal(income),
                expenses=Decimal(expenses),
            ))
        return result

    @staticmethod
    def get_category_chart(
        db:      Session,
        user_id: UUID,
        *,
        month: Optional[int] = None,
        year:  Optional[int] = None,
    ) -> list[CategoryChartItem]:
        query = (
            db.query(Transaction)
            .filter(
                Transaction.user_id == user_id,
                Transaction.type == TransactionType.expense,
                Transaction.status != TransactionStatus.cancelled,
            )
        )
        if month:
            query = query.filter(extract("month", Transaction.transaction_date) == month)
        if year:
            query = query.filter(extract("year",  Transaction.transaction_date) == year)

        rows = query.all()
        cat_totals: dict[str, Decimal] = defaultdict(Decimal)
        for tx in rows:
            cat_totals[tx.category.value] += tx.amount

        total = sum(cat_totals.values()) or Decimal('1')
        return [
            CategoryChartItem(
                category=cat,
                amount=amt,
                pct=round(float(amt / total * 100), 1),
            )
            for cat, amt in sorted(cat_totals.items(), key=lambda x: -x[1])
            if amt > 0
        ]

