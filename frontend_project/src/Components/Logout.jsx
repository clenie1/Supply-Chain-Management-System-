import React from "react";

function Logout({ onLogout }) {
  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include"
      });
      
      if (response.ok) {
        // Clear any local storage data
        localStorage.removeItem("username");
        localStorage.removeItem("token");
        
        // Show success message
        alert("Logged out successfully!");
        
        // Call the parent logout function
        onLogout();
      } else {
        alert("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      alert("Error logging out. Please check your connection.");
    }
  };

  return (
    <button 
      onClick={handleLogout} 
      className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition flex items-center space-x-2"
    >
      <span>🚪</span>
      <span>Logout</span>
    </button>
  );
}

export default Logout;