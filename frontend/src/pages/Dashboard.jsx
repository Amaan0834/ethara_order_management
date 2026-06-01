import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotification } from '../hooks/useNotification'

const Dashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { addNotification } = useNotification()

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const response = await api.get('/dashboard')
      setData(response.data)
      setError(null)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to fetch dashboard data'
      setError(msg)
      addNotification('Error', msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-error">
        {error}
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{data?.total_products}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{data?.total_customers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data?.total_orders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock Items</div>
          <div className="stat-value">{data?.low_stock_products.length}</div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div>
          <h2 className="section-title">Low Stock Alert</h2>
          {data?.low_stock_products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">All stock levels healthy</div>
              <p>No products are currently low in stock (quantity &le; 5).</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>In Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.low_stock_products.map((product) => (
                    <tr key={product.id}>
                      <td data-label="Product Name">{product.name}</td>
                      <td data-label="SKU">{product.sku}</td>
                      <td data-label="Price">${parseFloat(product.price).toFixed(2)}</td>
                      <td data-label="In Stock">
                        <span className="badge badge-warning">
                          {product.quantity_in_stock} remaining
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
