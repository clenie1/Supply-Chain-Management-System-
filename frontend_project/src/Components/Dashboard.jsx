import React, { useState } from "react";
import Home from "./Home";
import Supplier from "./Supplier";
import Shipment from "./Shipment";
import Delivery from "./Delivery";
import Reports from "./Reports";
import Logout from "./Logout";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Home");
  const [username] = useState(localStorage.getItem("username") || "User");

  const menuItems = [
    { name: "Home", icon: "🏠", component: Home },
    { name: "Supplier", icon: "🏭", component: Supplier },
    { name: "Shipment", icon: "📦", component: Shipment },
    { name: "Delivery", icon: "🚚", component: Delivery },
    { name: "Reports", icon: "📊", component: Reports }
  ];

  const renderPage = () => {
    const activeItem = menuItems.find(item => item.name === activePage);
    const Component = activeItem ? activeItem.component : Home;
    return <Component />;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation Bar */}
      <nav className="bg-blue-700 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📦</span>
              <span className="font-bold text-xl">SupplyNet SCMS</span>
            </div>

            {/* Navigation Links */}
            <div className="flex space-x-1">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setActivePage(item.name)}
                  className={`px-5 py-3 rounded-lg transition-all duration-200 flex items-center space-x-2
                    ${activePage === item.name 
                      ? 'bg-blue-800 shadow-inner' 
                      : 'hover:bg-blue-600'}`}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>

            {/* User Info and Logout */}
            <div className="flex items-center space-x-4">
              <Logout onLogout={onLogout} />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {renderPage()}
      </div>
    </div>
  );
}

export default Dashboard;