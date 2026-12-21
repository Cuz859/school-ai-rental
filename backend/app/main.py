import os
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Integer, DateTime, Text, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dev.db")
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase):
    pass

class Venue(Base):
    __tablename__ = "venues"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    location: Mapped[str] = mapped_column(String(200), default="")
    capacity: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(30), default="可租借")
    description: Mapped[str] = mapped_column(Text, default="")

class Equipment(Base):
    __tablename__ = "equipment"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(80), default="一般器材")
    total: Mapped[int] = mapped_column(Integer, default=1)
    available: Mapped[int] = mapped_column(Integer, default=1)

class Booking(Base):
    __tablename__ = "bookings"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    applicant: Mapped[str] = mapped_column(String(120))
    purpose: Mapped[str] = mapped_column(String(200))
    venue_name: Mapped[str] = mapped_column(String(120), default="")
    start_at: Mapped[str] = mapped_column(String(40))
    end_at: Mapped[str] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(30), default="待審核")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

def seed():
    with SessionLocal() as db:
        if not db.scalar(select(Venue.id).limit(1)):
            db.add_all([
                Venue(name="活動中心", location="學生活動中心 1 樓", capacity=120, status="可租借", description="適合講座、社團活動"),
                Venue(name="視聽教室 A", location="教學大樓 3 樓", capacity=50, status="可租借", description="投影設備、音響"),
                Venue(name="會議室 201", location="行政大樓 2 樓", capacity=16, status="可租借", description="適合小型會議"),
            ])
        if not db.scalar(select(Equipment.id).limit(1)):
            db.add_all([
                Equipment(name="投影機", category="視聽設備", total=8, available=8),
                Equipment(name="無線麥克風", category="音訊設備", total=12, available=12),
                Equipment(name="折疊桌", category="活動器材", total=30, available=30),
                Equipment(name="折疊椅", category="活動器材", total=100, available=100),
            ])
        db.commit()
seed()

app = FastAPI(title="校園智慧租借平台 API", version="0.1.0")
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class VenueIn(BaseModel):
    name: str
    location: str = ""
    capacity: int = Field(ge=0, default=0)
    description: str = ""

class EquipmentIn(BaseModel):
    name: str
    category: str = "一般器材"
    total: int = Field(ge=0, default=1)

class BookingIn(BaseModel):
    applicant: str
    purpose: str
    venue_name: str = ""
    start_at: str
    end_at: str

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/venues")
def list_venues(db: Session = Depends(get_db)):
    return db.scalars(select(Venue).order_by(Venue.id)).all()

@app.post("/api/venues")
def create_venue(data: VenueIn, db: Session = Depends(get_db)):
    item = Venue(**data.model_dump())
    db.add(item); db.commit(); db.refresh(item)
    return item

@app.get("/api/equipment")
def list_equipment(db: Session = Depends(get_db)):
    return db.scalars(select(Equipment).order_by(Equipment.id)).all()

@app.post("/api/equipment")
def create_equipment(data: EquipmentIn, db: Session = Depends(get_db)):
    item = Equipment(**data.model_dump(), available=data.total)
    db.add(item); db.commit(); db.refresh(item)
    return item

@app.get("/api/bookings")
def list_bookings(db: Session = Depends(get_db)):
    return db.scalars(select(Booking).order_by(Booking.id.desc())).all()

@app.post("/api/bookings")
def create_booking(data: BookingIn, db: Session = Depends(get_db)):
    if data.end_at <= data.start_at:
        raise HTTPException(400, "結束時間必須晚於開始時間")
    item = Booking(**data.model_dump())
    db.add(item); db.commit(); db.refresh(item)
    return item

@app.post("/api/bookings/{booking_id}/review")
def review_booking(booking_id: int, decision: str, db: Session = Depends(get_db)):
    item = db.get(Booking, booking_id)
    if not item:
        raise HTTPException(404, "找不到申請")
    if decision not in ("核准", "退回"):
        raise HTTPException(400, "decision 只能是核准或退回")
    item.status = decision
    db.commit(); db.refresh(item)
    return item
