from decimal import Decimal

from sqlalchemy.orm import Session

from models.models import Customer, Order, Product
from schemas.schemas import OrderCreate, OrderItemCreate
from services.services import create_order


SEED_PRODUCTS = [
    {
        "name": "Warehouse Label Printer",
        "sku": "PRN-1001",
        "price": Decimal("189.00"),
        "quantity_in_stock": 22,
    },
    {
        "name": "Barcode Scanner",
        "sku": "SCN-2040",
        "price": Decimal("79.50"),
        "quantity_in_stock": 14,
    },
    {
        "name": "Shipping Boxes - Medium",
        "sku": "BOX-3300",
        "price": Decimal("2.80"),
        "quantity_in_stock": 120,
    },
    {
        "name": "Packing Tape Roll",
        "sku": "TAP-1100",
        "price": Decimal("4.25"),
        "quantity_in_stock": 60,
    },
    {
        "name": "Thermal Paper Pack",
        "sku": "THM-9090",
        "price": Decimal("24.99"),
        "quantity_in_stock": 5,
    },
    {
        "name": "Desktop Scale",
        "sku": "SCL-4500",
        "price": Decimal("129.00"),
        "quantity_in_stock": 4,
    },
]

SEED_CUSTOMERS = [
    {
        "full_name": "Aarav Logistics",
        "email": "ops@aaravlogistics.example",
        "phone_number": "+91-98765-11001",
    },
    {
        "full_name": "BlueCart Retail",
        "email": "purchasing@bluecart.example",
        "phone_number": "+91-98765-11002",
    },
    {
        "full_name": "Northwind Stores",
        "email": "orders@northwind.example",
        "phone_number": "+91-98765-11003",
    },
    {
        "full_name": "Summit Supply Co.",
        "email": "hello@summitsupply.example",
        "phone_number": "+91-98765-11004",
    },
]

SEED_ORDERS = [
    {
        "customer_email": "ops@aaravlogistics.example",
        "items": [
            {"sku": "PRN-1001", "quantity": 2},
            {"sku": "BOX-3300", "quantity": 12},
        ],
    },
    {
        "customer_email": "purchasing@bluecart.example",
        "items": [
            {"sku": "SCN-2040", "quantity": 3},
            {"sku": "TAP-1100", "quantity": 10},
        ],
    },
    {
        "customer_email": "orders@northwind.example",
        "items": [
            {"sku": "THM-9090", "quantity": 2},
            {"sku": "BOX-3300", "quantity": 20},
        ],
    },
]


def seed_initial_data(db: Session) -> None:
    existing_products = {
        product.sku: product for product in db.query(Product).all()
    }
    existing_customers = {
        customer.email: customer for customer in db.query(Customer).all()
    }

    for product_data in SEED_PRODUCTS:
        if product_data["sku"] not in existing_products:
            db.add(Product(**product_data))

    for customer_data in SEED_CUSTOMERS:
        if customer_data["email"] not in existing_customers:
            db.add(Customer(**customer_data))

    db.commit()

    if db.query(Product).count() == 0 or db.query(Customer).count() == 0:
        return

    product_ids_by_sku = {
        product.sku: product.id for product in db.query(Product).all()
    }
    customer_ids_by_email = {
        customer.email: customer.id for customer in db.query(Customer).all()
    }

    if db.query(Order).count() > 0:
        return

    for order_data in SEED_ORDERS:
        create_order(
            db,
            OrderCreate(
                customer_id=customer_ids_by_email[order_data["customer_email"]],
                items=[
                    OrderItemCreate(
                        product_id=product_ids_by_sku[item["sku"]],
                        quantity=item["quantity"],
                    )
                    for item in order_data["items"]
                ],
            ),
        )
