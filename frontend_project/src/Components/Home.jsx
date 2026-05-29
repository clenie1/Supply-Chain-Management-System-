import React, { useState, useEffect } from "react";

function Home() {
  const [stats, setStats] = useState({
    totalSuppliers: 0,
    totalShipments: 0,
    deliveredShipments: 0,
    totalDeliveries: 0,
    totalQuantityDelivered: 0
  });
  const [recentShipments, setRecentShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchRecentShipments();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/dashboard/stats", {
        credentials: "include"
      });
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchRecentShipments = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/shipments", {
        credentials: "include"
      });
      const data = await response.json();
      setRecentShipments(Array.isArray(data) ? data.slice(0, 5) : []);
    } catch (error) {
      console.error("Error fetching shipments:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'In Transit': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statCards = [
    { title: "Total Suppliers", value: stats.totalSuppliers, icon: "🏭", color: "blue" },
    { title: "Total Shipments", value: stats.totalShipments, icon: "📦", color: "green" },
    { title: "Delivered", value: stats.deliveredShipments, icon: "✅", color: "purple" },
    { title: "Total Deliveries", value: stats.totalDeliveries, icon: "🚚", color: "orange" },
    { title: "Quantity Delivered", value: stats.totalQuantityDelivered, icon: "📊", color: "teal" }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to SupplyNet SCMS</h1>
        <p className="text-blue-100">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
        <p className="text-blue-100 mt-2">Supply Chain Management System - Musanze District</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className={`bg-white rounded-xl shadow-md p-5 border-l-4 border-${card.color}-500 hover:shadow-lg transition`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm uppercase">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className="text-3xl">{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Shipments */}
      <div className="bg-white rounded-xl shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Recent Shipments</h2>
          <p className="text-gray-500 text-sm">Latest 5 shipment records</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shipment #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Destination</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentShipments.length > 0 ? (
                recentShipments.map((shipment) => (
                  <tr key={shipment.shipmentNumber} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{shipment.shipmentNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{shipment.supplierName || shipment.supplierCode}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(shipment.shipmentDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{shipment.destination}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(shipment.shipmentStatus)}`}>
                        {shipment.shipmentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No shipment records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between">
            <div><h3 className="text-lg font-semibold">Add Supplier</h3><p className="text-green-100 text-sm">Register new supplier</p></div>
            <span className="text-3xl">🏭</span>
          </div>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between">
            <div><h3 className="text-lg font-semibold">Create Shipment</h3><p className="text-blue-100 text-sm">New shipment order</p></div>
            <span className="text-3xl">📦</span>
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between">
            <div><h3 className="text-lg font-semibold">Record Delivery</h3><p className="text-purple-100 text-sm">Update delivery status</p></div>
            <span className="text-3xl">🚚</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;