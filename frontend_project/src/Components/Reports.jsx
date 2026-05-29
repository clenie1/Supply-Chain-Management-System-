import React, { useState } from "react";

function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/reports/${reportType}`, {
        credentials: "include"
      });
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error("Error fetching report:", error);
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const reportTitle = reportType === "daily" ? "DAILY" : reportType === "weekly" ? "WEEKLY" : "MONTHLY";
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head><title>SupplyNet SCMS - ${reportTitle} Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .logo { font-size: 24px; font-weight: bold; color: #1e3a8a; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #1e3a8a; color: white; }
          .stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; margin: 20px 0; }
          .stat-card { background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; }
          @media print { body { padding: 20px; } }
        </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">SupplyNet Ltd</div>
            <h2>${reportTitle} SUPPLY CHAIN REPORT</h2>
            <p>Generated: ${new Date().toLocaleString()}</p>
          </div>
          <pre style="white-space:pre-wrap">${JSON.stringify(reportData, null, 2)}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Supply Chain Reports</h1>
      
      <div className="flex flex-wrap gap-4 mb-6">
        <button onClick={() => { setReportType("daily"); fetchReport(); }} className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">📅 Daily Report</button>
        <button onClick={() => { setReportType("weekly"); fetchReport(); }} className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">📊 Weekly Report</button>
        <button onClick={() => { setReportType("monthly"); fetchReport(); }} className="px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600">📈 Monthly Report</button>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2">Loading report...</p>
        </div>
      )}

      {reportData && !loading && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold capitalize">{reportData.reportType} Report</h2>
              <p className="text-sm opacity-90">{reportData.period || `Date: ${reportData.reportDate}`}</p>
            </div>
            <button onClick={printReport} className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2">
              🖨️ Print Report
            </button>
          </div>
          
          <div className="p-6">
            <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
              {JSON.stringify(reportData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;