import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotification } from '../hooks/useNotification'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [currentProductId, setCurrentProductId] = useState(null)
  
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    quantity_in_stock: ''
  })
  const [formValidationError, setFormValidationError] = useState(null)
  const { addNotification } = useNotification()

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await api.get('/products')
      setProducts(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const openAddModal = () => {
    setModalMode('add')
    setFormData({
      name: '',
      sku: '',
      price: '',
      quantity_in_stock: ''
    })
    setFormValidationError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (product) => {
    setModalMode('edit')
    setCurrentProductId(product.id)
    setFormData({
      name: product.name,
      sku: product.sku,
      price: product.price.toString(),
      quantity_in_stock: product.quantity_in_stock.toString()
    })
    setFormValidationError(null)
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormValidationError(null)

    if (!formData.name.trim()) {
      setFormValidationError('Product name is required')
      return
    }
    if (!formData.sku.trim()) {
      setFormValidationError('SKU is required')
      return
    }
    const priceNum = parseFloat(formData.price)
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormValidationError('Price must be a positive number')
      return
    }
    const stockNum = parseInt(formData.quantity_in_stock, 10)
    if (isNaN(stockNum) || stockNum < 0) {
      setFormValidationError('Stock quantity cannot be negative')
      return
    }

    try {
      const payload = {
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        price: priceNum,
        quantity_in_stock: stockNum
      }

      if (modalMode === 'add') {
        await api.post('/products', payload)
        addNotification('Success', 'Product added successfully', 'success')
      } else {
        await api.put(`/products/${currentProductId}`, payload)
        addNotification('Success', 'Product updated successfully', 'success')
      }

      setIsModalOpen(false)
      fetchProducts()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'An error occurred. Check inputs.'
      setFormValidationError(errorMsg)
      addNotification('Error', errorMsg, 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }
    try {
      await api.delete(`/products/${id}`)
      addNotification('Success', 'Product deleted successfully', 'success')
      fetchProducts()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete product. It may be linked to orders.'
      addNotification('Error', errorMsg, 'error')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <button className="btn btn-primary" onClick={openAddModal}>Add Product</button>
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

      {!loading && !error && products.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-title">No products found</div>
          <p>Click "Add Product" to create your first inventory item.</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>In Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td data-label="Name">{product.name}</td>
                  <td data-label="SKU">{product.sku}</td>
                  <td data-label="Price">${parseFloat(product.price).toFixed(2)}</td>
                  <td data-label="In Stock">{product.quantity_in_stock}</td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn" onClick={() => openEditModal(product)}>Edit</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(product.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{modalMode === 'add' ? 'Add Product' : 'Edit Product'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body">
                {formValidationError && (
                  <div className="alert alert-error">
                    {formValidationError}
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU</label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    step="0.01"
                    min="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity in Stock</label>
                  <input
                    type="number"
                    name="quantity_in_stock"
                    min="0"
                    value={formData.quantity_in_stock}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {modalMode === 'add' ? 'Add Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products
