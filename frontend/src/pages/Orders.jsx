import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotification } from '../hooks/useNotification'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)

  const [orderCustomer, setOrderCustomer] = useState('')
  const [orderItems, setOrderItems] = useState([
    { product_id: '', quantity: 1, price: 0, maxStock: 0 }
  ])
  const [formValidationError, setFormValidationError] = useState(null)
  const { addNotification } = useNotification()

  const fetchData = async () => {
    try {
      setLoading(true)
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        api.get('/orders'),
        api.get('/customers'),
        api.get('/products')
      ])
      setOrders(ordersRes.data)
      setCustomers(customersRes.data)
      setProducts(productsRes.data)
      setError(null)
    } catch (err) {
      setError('Failed to load system data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openCreateModal = () => {
    setOrderCustomer('')
    setOrderItems([{ product_id: '', quantity: 1, price: 0, maxStock: 0 }])
    setFormValidationError(null)
    setIsCreateModalOpen(true)
  }

  const handleCustomerChange = (e) => {
    setOrderCustomer(e.target.value)
  }

  const handleItemChange = (index, field, value) => {
    const updated = [...orderItems]
    if (field === 'product_id') {
      const prod = products.find((p) => p.id === parseInt(value, 10))
      updated[index].product_id = value
      updated[index].price = prod ? parseFloat(prod.price) : 0
      updated[index].maxStock = prod ? prod.quantity_in_stock : 0
    } else if (field === 'quantity') {
      updated[index].quantity = parseInt(value, 10) || 0
    }
    setOrderItems(updated)
  }

  const addItemRow = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: 1, price: 0, maxStock: 0 }])
  }

  const removeItemRow = (index) => {
    const updated = orderItems.filter((_, i) => i !== index)
    setOrderItems(updated)
  }

  const calculateTotal = () => {
    return orderItems.reduce((acc, item) => acc + item.price * (item.quantity || 0), 0)
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    setFormValidationError(null)

    if (!orderCustomer) {
      setFormValidationError('Please select a customer')
      return
    }

    if (orderItems.length === 0) {
      setFormValidationError('Please add at least one product')
      return
    }

    const itemsPayload = []
    for (const item of orderItems) {
      if (!item.product_id) {
        setFormValidationError('Please select a product for all rows')
        return
      }
      if (item.quantity <= 0) {
        setFormValidationError('Quantity must be greater than zero')
        return
      }
      if (item.quantity > item.maxStock) {
        const prod = products.find((p) => p.id === parseInt(item.product_id, 10))
        setFormValidationError(
          `Insufficient stock for product '${prod?.name}'. Requested: ${item.quantity}, Available: ${item.maxStock}`
        )
        return
      }
      itemsPayload.push({
        product_id: parseInt(item.product_id, 10),
        quantity: item.quantity
      })
    }

    try {
      const payload = {
        customer_id: parseInt(orderCustomer, 10),
        items: itemsPayload
      }

      await api.post('/orders', payload)
      addNotification('Success', 'Order created successfully', 'success')
      setIsCreateModalOpen(false)
      fetchData()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to place order'
      setFormValidationError(errorMsg)
      addNotification('Error', errorMsg, 'error')
    }
  }

  const openDetailsModal = (order) => {
    setSelectedOrder(order)
    setIsDetailsModalOpen(true)
  }

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) {
      return
    }
    try {
      await api.delete(`/orders/${id}`)
      addNotification('Success', 'Order deleted successfully', 'success')
      fetchData()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete order'
      addNotification('Error', errorMsg, 'error')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={openCreateModal}>Create Order</button>
      </div>

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner" />
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-title">No orders found</div>
          <p>Click "Create Order" to build a client invoice.</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total Amount</th>
                <th>Placed At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Order ID">#{order.id}</td>
                  <td data-label="Customer">{order.customer_name}</td>
                  <td data-label="Total Amount">${parseFloat(order.total_amount).toFixed(2)}</td>
                  <td data-label="Placed At">{new Date(order.created_at).toLocaleString()}</td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn" onClick={() => openDetailsModal(order)}>Details</button>
                      <button className="btn btn-danger" onClick={() => handleDeleteOrder(order.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isCreateModalOpen && (
        <div className="modal-backdrop">
          <div className="modal modal-large">
            <div className="modal-header">
              <h3 className="modal-title">Create New Order</h3>
              <button className="modal-close" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateOrder}>
              <div className="modal-body">
                {formValidationError && (
                  <div className="alert alert-error">
                    {formValidationError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Select Customer</label>
                  <select
                    value={orderCustomer}
                    onChange={handleCustomerChange}
                    className="form-control"
                    required
                  >
                    <option value="">-- Select Customer --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="order-items-builder">
                  <div className="form-label" style={{ marginBottom: '12px' }}>Order Items</div>
                  {orderItems.map((item, index) => (
                    <div key={index} className="order-item-row">
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '11px' }}>Product</label>
                        <select
                          value={item.product_id}
                          onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                          className="form-control"
                          required
                        >
                          <option value="">-- Select Product --</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (SKU: {p.sku}) [Stock: {p.quantity_in_stock}]
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '11px' }}>Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '11px' }}>Unit Price</label>
                        <input
                          type="text"
                          value={item.price > 0 ? `$${item.price.toFixed(2)}` : '-'}
                          className="form-control"
                          disabled
                          style={{ backgroundColor: 'var(--gray-50)' }}
                        />
                      </div>

                      {orderItems.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => removeItemRow(index)}
                          style={{ padding: '8px 12px' }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    className="btn"
                    onClick={addItemRow}
                    style={{ marginTop: '16px' }}
                  >
                    Add Product Line
                  </button>

                  <div className="order-totals">
                    <span>Order Total:</span>
                    <span>${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setIsCreateModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDetailsModalOpen && selectedOrder && (
        <div className="modal-backdrop">
          <div className="modal modal-large">
            <div className="modal-header">
              <h3 className="modal-title">Order Details #{selectedOrder.id}</h3>
              <button className="modal-close" onClick={() => setIsDetailsModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <strong>Customer Info:</strong>
                  <div>{selectedOrder.customer_name}</div>
                </div>
                <div>
                  <strong>Order Summary:</strong>
                  <div>Placed: {new Date(selectedOrder.created_at).toLocaleString()}</div>
                  <div>Total Amount: ${parseFloat(selectedOrder.total_amount).toFixed(2)}</div>
                </div>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td data-label="Product Name">{item.product_name}</td>
                        <td data-label="Quantity">{item.quantity}</td>
                        <td data-label="Unit Price">${parseFloat(item.unit_price).toFixed(2)}</td>
                        <td data-label="Total">${(item.quantity * parseFloat(item.unit_price)).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setIsDetailsModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders
