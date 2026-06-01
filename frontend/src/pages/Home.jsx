import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div className="home-page">
      <section className="home-intro">
        <span className="home-eyebrow">Inventory manager</span>
        <h1 className="home-title">A simple place to manage stock, customers, and orders.</h1>
        <p className="home-description">
          Keep day-to-day operations organized with a clean workflow for your catalog, customer list, and order pipeline.
        </p>
        <div className="home-actions">
          <Link to="/dashboard" className="btn btn-primary">Open Dashboard</Link>
          <Link to="/orders" className="btn">Create Orders</Link>
        </div>
      </section>

      <section className="home-links-grid">
        <Link to="/products" className="home-link-card">
          <span className="home-link-label">Products</span>
          <h2 className="home-link-title">Update inventory and pricing</h2>
          <p className="home-link-copy">Maintain SKUs, stock counts, and product details from one place.</p>
        </Link>

        <Link to="/customers" className="home-link-card">
          <span className="home-link-label">Customers</span>
          <h2 className="home-link-title">Keep customer records tidy</h2>
          <p className="home-link-copy">Track buyer details so repeat orders are faster to process.</p>
        </Link>

        <Link to="/orders" className="home-link-card">
          <span className="home-link-label">Orders</span>
          <h2 className="home-link-title">Build and review live orders</h2>
          <p className="home-link-copy">Create orders with current stock visibility and clear totals.</p>
        </Link>
      </section>
    </div>
  )
}

export default Home
