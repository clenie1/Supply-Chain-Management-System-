import React, { useState } from "react";

function Create_account({ setPage }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password, confirmPassword }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSuccess("Account created successfully!");
        setTimeout(() => setPage("Login"), 2000);
      } else {
        setError(data.message || "Failed to create account");
      }
    } catch (error) {
      setError("Connection error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-700">
      <div className="bg-white p-8 rounded-lg shadow-xl w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Username *</label>
            <input type="text" className="w-full p-3 border rounded-lg" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Password *</label>
            <input type="password" className="w-full p-3 border rounded-lg" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <p className="text-xs text-gray-500 mt-1">Minimum 4 characters</p>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Confirm Password *</label>
            <input type="password" className="w-full p-3 border rounded-lg" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          </div>
          {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}
          {success && <p className="text-green-500 mb-3 text-sm">{success}</p>}
          <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition font-semibold">Create Account</button>
          <button type="button" onClick={() => setPage("Login")} className="w-full mt-3 bg-gray-600 text-white p-3 rounded-lg hover:bg-gray-700 transition font-semibold">Back to Login</button>
        </form>
      </div>
    </div>
  );
}

export default Create_account;