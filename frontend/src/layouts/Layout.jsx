import React, { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed((prev) => !prev)
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <header className="mobile-header">
        <span className="mobile-title">Inventory Manager</span>
        <button className="menu-toggle" onClick={toggleSidebar}>
          <Menu size={22} />
        </button>
      </header>
      
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={closeSidebar}
        onToggleCollapse={toggleSidebarCollapsed}
      />
      
      {isSidebarOpen && (
        <div className="modal-backdrop" onClick={closeSidebar} style={{ zIndex: 45 }} />
      )}
      
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}

export default Layout
