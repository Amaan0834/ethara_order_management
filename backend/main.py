import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.session import engine, Base, SessionLocal
from routers import products, customers, orders, dashboard
from services.seed import seed_initial_data

Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    seed_initial_data(db)
finally:
    db.close()

app = FastAPI(title="Inventory & Order Management System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(dashboard.router)
