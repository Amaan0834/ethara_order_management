import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useNotification } from '../hooks/useNotification'

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: ''
  })
  const [formValidationError, setFormValidationError] = useState(null)
  const { addNotification } = useNotification()

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const response = await api.get('/customers')
      setCustomers(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const openAddModal = () => {
    setFormData({
      full_name: '',
      email: '',
      phone_number: ''
    })
    setFormValidationError(null)
    setIsModalOpen(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormValidationError(null)

    if (!formData.full_name.trim()) {
      setFormValidationError('Full name is required')
      return
    }
    if (!formData.email.trim()) {
      setFormValidationError('Email is required')
      return
    }

    try {
      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone_number.trim() || null
      }

      await api.post('/customers', payload)
      addNotification('Success', 'Customer registered successfully', 'success')
      setIsModalOpen(false)
      fetchCustomers()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'An error occurred. Check inputs.'
      setFormValidationError(errorMsg)
      addNotification('Error', errorMsg, 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return
    }
    try {
      await api.delete(`/customers/${id}`)
      addNotification('Success', 'Customer deleted successfully', 'success')
      fetchCustomers()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete customer. They might have active orders.'
      addNotification('Error', errorMsg, 'error')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <button className="btn btn-primary" onClick={openAddModal}>Add Customer</button>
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

      {!loading && !error && customers.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-title">No customers found</div>
          <p>Click "Add Customer" to register your first client.</p>
        </div>
      )}

      {!loading && !error && customers.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td data-label="Full Name">{customer.full_name}</td>
                  <td data-label="Email">{customer.email}</td>
                  <td data-label="Phone Number">{customer.phone_number || '-'}</td>
                  <td data-label="Actions">
                    <button className="btn btn-danger" onClick={() => handleDelete(customer.id)}>Delete</button>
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
              <h3 className="modal-title">Add Customer</h3>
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
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    className="form-control"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
