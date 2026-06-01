from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from models.models import Product, Customer, Order, OrderItem
from schemas.schemas import OrderCreate

def create_order(db: Session, order_data: OrderCreate) -> Order:
    customer = db.query(Customer).filter(Customer.id == order_data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with id {order_data.customer_id} does not exist"
        )
    
    try:
        total_amount = 0
        order_items = []
        
        for item in order_data.items:
            product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Product with id {item.product_id} does not exist"
                )
            
            if product.quantity_in_stock < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for product '{product.name}'. Requested: {item.quantity}, Available: {product.quantity_in_stock}"
                )
            
            product.quantity_in_stock -= item.quantity
            item_total = product.price * item.quantity
            total_amount += item_total
            
            order_item = OrderItem(
                product_id=product.id,
                quantity=item.quantity,
                unit_price=product.price
            )
            order_items.append(order_item)
            
        new_order = Order(
            customer_id=order_data.customer_id,
            total_amount=total_amount,
            items=order_items
        )
        db.add(new_order)
        db.commit()
        db.refresh(new_order)
        return new_order
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

def get_dashboard_data(db: Session):
    total_products = db.query(Product).count()
    total_customers = db.query(Customer).count()
    total_orders = db.query(Order).count()
    low_stock_products = db.query(Product).filter(Product.quantity_in_stock <= 5).all()
    
    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_products": low_stock_products
    }
