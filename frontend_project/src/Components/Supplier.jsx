import React, { useState, useEffect } from "react";

function Supplier() {
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({
    supplierCode: "",
    supplierName: "",
    telephone: "",
    address: "",
    email: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchSuppliers();
  }, []);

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
      const url = editingId ? `http://localhost:5000/api/suppliers/${editingId}` : "http://localhost:5000/api/suppliers";
      const method = editingId ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setMessage({ text: editingId ? "Supplier updated successfully!" : "Supplier added successfully!", type: "success" });
        resetForm();
        fetchSuppliers();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving supplier", type: "error" });
    }
  };

  const handleEdit = (supplier) => {
    setFormData(supplier);
    setEditingId(supplier.supplierCode);
  };

  const handleDelete = async (supplierCode) => {
    if (window.confirm("Delete this supplier? This will also delete related shipments.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/suppliers/${supplierCode}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (response.ok) {
          setMessage({ text: "Supplier deleted successfully!", type: "success" });
          fetchSuppliers();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting supplier", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({ supplierCode: "", supplierName: "", telephone: "", address: "", email: "" });
    setEditingId(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Supplier Management</h1>
      
      {message.text && (
        <div className={`p-3 rounded mb-4 ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <input type="text" placeholder="Supplier Code *" className="p-2 border rounded" value={formData.supplierCode} onChange={(e) => setFormData({ ...formData, supplierCode: e.target.value })} required disabled={editingId} />
          <input type="text" placeholder="Supplier Name *" className="p-2 border rounded" value={formData.supplierName} onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })} required />
          <input type="tel" placeholder="Telephone *" className="p-2 border rounded" value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} required />
          <input type="text" placeholder="Address" className="p-2 border rounded" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
          <input type="email" placeholder="Email *" className="p-2 border rounded" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
        </div>
        <div className="flex gap-2 mt-3">
          <button type="submit" className={`px-4 py-2 rounded text-white ${editingId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-500 hover:bg-blue-600'}`}>{editingId ? 'Update Supplier' : 'Add Supplier'}</button>
          {editingId && <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600">Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr><th className="p-3 text-left">Code</th><th className="p-3 text-left">Name</th><th className="p-3 text-left">Telephone</th><th className="p-3 text-left">Email</th><th className="p-3 text-left">Address</th><th className="p-3 text-center">Actions</th></tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.supplierCode} className="border-b hover:bg-gray-50">
                <td className="p-3">{s.supplierCode}</td><td className="p-3">{s.supplierName}</td>
                <td className="p-3">{s.telephone}</td><td className="p-3">{s.email}</td>
                <td className="p-3">{s.address}</td>
                <td className="p-3 text-center">
                  <button onClick={() => handleEdit(s)} className="bg-yellow-500 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-600">Edit</button>
                  <button onClick={() => handleDelete(s.supplierCode)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Supplier;