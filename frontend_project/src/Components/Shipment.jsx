import React, { useState, useEffect } from "react";

function Shipment() {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({
    shipmentNumber: "",
    supplierCode: "",
    shipmentDate: "",
    shipmentStatus: "Pending",
    destination: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchShipments();
    fetchSuppliers();
  }, []);

  const fetchShipments = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/shipments", { credentials: "include" });
      const data = await response.json();
      setShipments(data);
    } catch (error) {
      console.error("Error fetching shipments:", error);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/suppliers", { credentials: "include" });
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `http://localhost:5000/api/shipments/${editingId}` : "http://localhost:5000/api/shipments";
      const method = editingId ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setMessage({ text: editingId ? "Shipment updated successfully!" : "Shipment added successfully!", type: "success" });
        resetForm();
        fetchShipments();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving shipment", type: "error" });
    }
  };

  const handleEdit = (shipment) => {
    setFormData(shipment);
    setEditingId(shipment.shipmentNumber);
  };

  const handleDelete = async (shipmentNumber) => {
    if (window.confirm("Delete this shipment? Related deliveries will also be deleted.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/shipments/${shipmentNumber}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (response.ok) {
          setMessage({ text: "Shipment deleted successfully!", type: "success" });
          fetchShipments();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting shipment", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({ shipmentNumber: "", supplierCode: "", shipmentDate: "", shipmentStatus: "Pending", destination: "" });
    setEditingId(null);
  };

  const getStatusBadge = (status) => {
    const colors = { 'Delivered': 'bg-green-100 text-green-800', 'In Transit': 'bg-blue-100 text-blue-800', 'Pending': 'bg-yellow-100 text-yellow-800', 'Cancelled': 'bg-red-100 text-red-800' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Shipment Management</h1>
      
      {message.text && (
        <div className={`p-3 rounded mb-4 ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <input type="text" placeholder="Shipment Number *" className="p-2 border rounded" value={formData.shipmentNumber} onChange={(e) => setFormData({ ...formData, shipmentNumber: e.target.value })} required disabled={editingId} />
          <select className="p-2 border rounded" value={formData.supplierCode} onChange={(e) => setFormData({ ...formData, supplierCode: e.target.value })} required>
            <option value="">Select Supplier</option>
            {suppliers.map(s => <option key={s.supplierCode} value={s.supplierCode}>{s.supplierCode} - {s.supplierName}</option>)}
          </select>
          <input type="date" className="p-2 border rounded" value={formData.shipmentDate} onChange={(e) => setFormData({ ...formData, shipmentDate: e.target.value })} required />
          <select className="p-2 border rounded" value={formData.shipmentStatus} onChange={(e) => setFormData({ ...formData, shipmentStatus: e.target.value })}>
            <option>Pending</option><option>In Transit</option><option>Delivered</option><option>Cancelled</option>
          </select>
          <input type="text" placeholder="Destination" className="p-2 border rounded" value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} />
        </div>
        <div className="flex gap-2 mt-3">
          <button type="submit" className={`px-4 py-2 rounded text-white ${editingId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-500 hover:bg-blue-600'}`}>{editingId ? 'Update Shipment' : 'Add Shipment'}</button>
          {editingId && <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr><th className="p-3 text-left">Shipment #</th><th className="p-3 text-left">Supplier</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Destination</th><th className="p-3 text-left">Status</th><th className="p-3 text-center">Actions</th></tr>
          </thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s.shipmentNumber} className="border-b hover:bg-gray-50">
                <td className="p-3">{s.shipmentNumber}</td><td className="p-3">{s.supplierName || s.supplierCode}</td>
                <td className="p-3">{new Date(s.shipmentDate).toLocaleDateString()}</td><td className="p-3">{s.destination}</td>
                <td className="p-3">{getStatusBadge(s.shipmentStatus)}</td>
                <td className="p-3 text-center">
                  <button onClick={() => handleEdit(s)} className="bg-yellow-500 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-600">Edit</button>
                  <button onClick={() => handleDelete(s.shipmentNumber)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Shipment;