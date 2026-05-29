import React, { useState, useEffect } from "react";

function Delivery() {
  const [deliveries, setDeliveries] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [formData, setFormData] = useState({
    deliveryCode: "",
    shipmentNumber: "",
    deliveryDate: "",
    quantityDelivered: 0,
    deliveryStatus: "Pending"
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchDeliveries();
    fetchShipments();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/deliveries", { credentials: "include" });
      const data = await response.json();
      setDeliveries(data);
    } catch (error) {
      console.error("Error fetching deliveries:", error);
    }
  };

  const fetchShipments = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/shipments", { credentials: "include" });
      const data = await response.json();
      setShipments(data);
    } catch (error) {
      console.error("Error fetching shipments:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `http://localhost:5000/api/deliveries/${editingId}` : "http://localhost:5000/api/deliveries";
      const method = editingId ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setMessage({ text: editingId ? "Delivery updated successfully!" : "Delivery added successfully!", type: "success" });
        resetForm();
        fetchDeliveries();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving delivery", type: "error" });
    }
  };

  const handleEdit = (delivery) => {
    setFormData(delivery);
    setEditingId(delivery.deliveryCode);
  };

  const handleDelete = async (deliveryCode) => {
    if (window.confirm("Delete this delivery record?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/deliveries/${deliveryCode}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (response.ok) {
          setMessage({ text: "Delivery deleted successfully!", type: "success" });
          fetchDeliveries();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting delivery", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({ deliveryCode: "", shipmentNumber: "", deliveryDate: "", quantityDelivered: 0, deliveryStatus: "Pending" });
    setEditingId(null);
  };

  const getStatusBadge = (status) => {
    const colors = { 'Completed': 'bg-green-100 text-green-800', 'In Progress': 'bg-blue-100 text-blue-800', 'Pending': 'bg-yellow-100 text-yellow-800', 'Failed': 'bg-red-100 text-red-800' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Delivery Management</h1>
      
      {message.text && (
        <div className={`p-3 rounded mb-4 ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <input type="text" placeholder="Delivery Code *" className="p-2 border rounded" value={formData.deliveryCode} onChange={(e) => setFormData({ ...formData, deliveryCode: e.target.value })} required disabled={editingId} />
          <select className="p-2 border rounded" value={formData.shipmentNumber} onChange={(e) => setFormData({ ...formData, shipmentNumber: e.target.value })} required>
            <option value="">Select Shipment</option>
            {shipments.map(s => <option key={s.shipmentNumber} value={s.shipmentNumber}>{s.shipmentNumber} - {s.destination}</option>)}
          </select>
          <input type="date" className="p-2 border rounded" value={formData.deliveryDate} onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })} required />
          <input type="number" placeholder="Quantity Delivered" className="p-2 border rounded" value={formData.quantityDelivered} onChange={(e) => setFormData({ ...formData, quantityDelivered: parseInt(e.target.value) })} required />
          <select className="p-2 border rounded" value={formData.deliveryStatus} onChange={(e) => setFormData({ ...formData, deliveryStatus: e.target.value })}>
            <option>Pending</option><option>In Progress</option><option>Completed</option><option>Failed</option>
          </select>
        </div>
        <div className="flex gap-2 mt-3">
          <button type="submit" className={`px-4 py-2 rounded text-white ${editingId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-500 hover:bg-blue-600'}`}>{editingId ? 'Update Delivery' : 'Add Delivery'}</button>
          {editingId && <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr><th className="p-3 text-left">Code</th><th className="p-3 text-left">Shipment #</th><th className="p-3 text-left">Date</th><th className="p-3 text-right">Quantity</th><th className="p-3 text-left">Status</th><th className="p-3 text-center">Actions</th></tr>
          </thead>
          <tbody>
            {deliveries.map((d) => (
              <tr key={d.deliveryCode} className="border-b hover:bg-gray-50">
                <td className="p-3">{d.deliveryCode}</td><td className="p-3">{d.shipmentNumber}</td>
                <td className="p-3">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                <td className="p-3 text-right">{d.quantityDelivered}</td>
                <td className="p-3">{getStatusBadge(d.deliveryStatus)}</td>
                <td className="p-3 text-center">
                  <button onClick={() => handleEdit(d)} className="bg-yellow-500 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-600">Edit</button>
                  <button onClick={() => handleDelete(d.deliveryCode)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Delivery;