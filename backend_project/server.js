const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Session storage
const sessions = {};

// CORS configuration
const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error('CORS not allowed'), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',  // Your MySQL password
  database: 'scms'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to SCMS database');
});

// Helper function to get session
const getSession = (req) => {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  const sessionId = cookieHeader.split('sessionId=')[1]?.split(';')[0];
  return sessions[sessionId];
};

// ==================== AUTHENTICATION ====================

// Create account - USING CORRECT TABLE NAME 'users'
app.post('/api/create-account', (req, res) => {
  console.log('Create account request:', req.body);
  const { username, password, confirmPassword } = req.body;
  
  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }
  if (password.length < 4) {
    return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
  }
  
  // Fixed: Using 'users' table (plural) instead of 'user'
  const query = 'INSERT INTO users (username, password) VALUES (?, ?)';
  db.query(query, [username, password], (err, result) => {
    if (err) {
      console.error('Insert error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ success: false, message: 'Username already exists' });
      }
      return res.status(500).json({ success: false, message: 'Database error: ' + err.message });
    }
    console.log('User created successfully:', username);
    res.json({ success: true, message: 'Account created successfully' });
  });
});

// Login - USING CORRECT TABLE NAME 'users'
app.post('/api/login', (req, res) => {
  console.log('Login request:', req.body.username);
  const { username, password } = req.body;
  
  // Fixed: Using 'users' table (plural)
  const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
  
  db.query(query, [username, password], (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    const user = results[0];
    const sessionId = Date.now().toString() + Math.random().toString();
    sessions[sessionId] = { userId: user.id, username: user.username };
    
    res.setHeader('Set-Cookie', `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=86400; SameSite=Lax`);
    res.json({ success: true, message: 'Login successful', username: user.username });
  });
});

// Check authentication
app.get('/api/check-auth', (req, res) => {
  const session = getSession(req);
  if (session) {
    res.json({ authenticated: true, username: session.username });
  } else {
    res.json({ authenticated: false });
  }
});

// Logout
app.post('/api/logout', (req, res) => {
  const sessionId = req.headers.cookie?.split('sessionId=')[1]?.split(';')[0];
  if (sessionId) {
    delete sessions[sessionId];
  }
  res.setHeader('Set-Cookie', 'sessionId=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ success: true });
});

// ==================== SUPPLIER CRUD ====================

// Get all suppliers
app.get('/api/suppliers', (req, res) => {
  db.query('SELECT * FROM supplier ORDER BY supplierCode', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Create supplier
app.post('/api/suppliers', (req, res) => {
  const { supplierCode, supplierName, telephone, address, email } = req.body;
  const query = 'INSERT INTO supplier (supplierCode, supplierName, telephone, address, email) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [supplierCode, supplierName, telephone, address, email], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Supplier code already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, message: 'Supplier added successfully' });
  });
});

// Update supplier
app.put('/api/suppliers/:supplierCode', (req, res) => {
  const { supplierCode } = req.params;
  const { supplierName, telephone, address, email } = req.body;
  const query = 'UPDATE supplier SET supplierName=?, telephone=?, address=?, email=? WHERE supplierCode=?';
  db.query(query, [supplierName, telephone, address, email, supplierCode], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Supplier updated successfully' });
  });
});

// Delete supplier
app.delete('/api/suppliers/:supplierCode', (req, res) => {
  db.query('DELETE FROM supplier WHERE supplierCode=?', [req.params.supplierCode], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Supplier deleted successfully' });
  });
});

// ==================== SHIPMENT CRUD ====================

// Get all shipments with supplier name
app.get('/api/shipments', (req, res) => {
  db.query(`
    SELECT s.*, sup.supplierName 
    FROM shipment s
    LEFT JOIN supplier sup ON s.supplierCode = sup.supplierCode
    ORDER BY s.shipmentDate DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Create shipment
app.post('/api/shipments', (req, res) => {
  const { shipmentNumber, supplierCode, shipmentDate, shipmentStatus, destination } = req.body;
  const query = 'INSERT INTO shipment (shipmentNumber, supplierCode, shipmentDate, shipmentStatus, destination) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [shipmentNumber, supplierCode, shipmentDate, shipmentStatus, destination], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Shipment number already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, message: 'Shipment added successfully' });
  });
});

// Update shipment
app.put('/api/shipments/:shipmentNumber', (req, res) => {
  const { shipmentNumber } = req.params;
  const { shipmentDate, shipmentStatus, destination } = req.body;
  const query = 'UPDATE shipment SET shipmentDate=?, shipmentStatus=?, destination=? WHERE shipmentNumber=?';
  db.query(query, [shipmentDate, shipmentStatus, destination, shipmentNumber], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Shipment updated successfully' });
  });
});

// Delete shipment
app.delete('/api/shipments/:shipmentNumber', (req, res) => {
  db.query('DELETE FROM shipment WHERE shipmentNumber=?', [req.params.shipmentNumber], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Shipment deleted successfully' });
  });
});

// ==================== DELIVERY CRUD ====================

// Get all deliveries with shipment info
app.get('/api/deliveries', (req, res) => {
  db.query(`
    SELECT d.*, s.shipmentNumber, s.destination
    FROM delivery d
    LEFT JOIN shipment s ON d.shipmentNumber = s.shipmentNumber
    ORDER BY d.deliveryDate DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Create delivery
app.post('/api/deliveries', (req, res) => {
  const { deliveryCode, shipmentNumber, deliveryDate, quantityDelivered, deliveryStatus } = req.body;
  const query = 'INSERT INTO delivery (deliveryCode, shipmentNumber, deliveryDate, quantityDelivered, deliveryStatus) VALUES (?, ?, ?, ?, ?)';
  db.query(query, [deliveryCode, shipmentNumber, deliveryDate, quantityDelivered, deliveryStatus], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Delivery code already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, message: 'Delivery added successfully' });
  });
});

// Update delivery
app.put('/api/deliveries/:deliveryCode', (req, res) => {
  const { deliveryCode } = req.params;
  const { deliveryDate, quantityDelivered, deliveryStatus } = req.body;
  const query = 'UPDATE delivery SET deliveryDate=?, quantityDelivered=?, deliveryStatus=? WHERE deliveryCode=?';
  db.query(query, [deliveryDate, quantityDelivered, deliveryStatus, deliveryCode], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Delivery updated successfully' });
  });
});

// Delete delivery
app.delete('/api/deliveries/:deliveryCode', (req, res) => {
  db.query('DELETE FROM delivery WHERE deliveryCode=?', [req.params.deliveryCode], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: 'Delivery deleted successfully' });
  });
});

// ==================== DASHBOARD STATS ====================

app.get('/api/dashboard/stats', (req, res) => {
  db.query('SELECT COUNT(*) as count FROM supplier', (err, supplierResult) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query('SELECT COUNT(*) as count, SUM(CASE WHEN shipmentStatus = "Delivered" THEN 1 ELSE 0 END) as delivered FROM shipment', (err, shipmentResult) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.query('SELECT COUNT(*) as count, SUM(quantityDelivered) as totalQuantity FROM delivery', (err, deliveryResult) => {
        if (err) return res.status(500).json({ error: err.message });
        
        res.json({
          totalSuppliers: supplierResult[0].count,
          totalShipments: shipmentResult[0].count,
          deliveredShipments: shipmentResult[0].delivered || 0,
          totalDeliveries: deliveryResult[0].count,
          totalQuantityDelivered: deliveryResult[0].totalQuantity || 0
        });
      });
    });
  });
});

// ==================== REPORTS ====================

// Daily report
app.get('/api/reports/daily', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  db.query('SELECT * FROM supplier', (err, suppliers) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query('SELECT * FROM shipment WHERE shipmentDate = ?', [today], (err, shipments) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.query('SELECT * FROM delivery WHERE deliveryDate = ?', [today], (err, deliveries) => {
        if (err) return res.status(500).json({ error: err.message });
        
        res.json({
          reportType: 'daily',
          reportDate: today,
          period: `Report for ${today}`,
          suppliers: suppliers,
          shipments: shipments,
          deliveries: deliveries,
          summary: {
            totalSuppliers: suppliers.length,
            totalShipments: shipments.length,
            totalDeliveries: deliveries.length,
            totalQuantity: deliveries.reduce((sum, d) => sum + d.quantityDelivered, 0)
          }
        });
      });
    });
  });
});

// Weekly report
app.get('/api/reports/weekly', (req, res) => {
  db.query(`
    SELECT 
      DATE(shipmentDate) as date,
      COUNT(*) as totalShipments,
      SUM(CASE WHEN shipmentStatus = 'Delivered' THEN 1 ELSE 0 END) as deliveredShipments
    FROM shipment 
    WHERE shipmentDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    GROUP BY DATE(shipmentDate)
    ORDER BY date DESC
  `, (err, shipments) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query(`
      SELECT 
        DATE(deliveryDate) as date,
        COUNT(*) as totalDeliveries,
        SUM(quantityDelivered) as totalQuantity
      FROM delivery 
      WHERE deliveryDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(deliveryDate)
      ORDER BY date DESC
    `, (err, deliveries) => {
      if (err) return res.status(500).json({ error: err.message });
      
      res.json({
        reportType: 'weekly',
        period: 'Last 7 days',
        shipments: shipments,
        deliveries: deliveries,
        summary: {
          totalShipments: shipments.reduce((sum, s) => sum + s.totalShipments, 0),
          totalDeliveries: deliveries.reduce((sum, d) => sum + d.totalDeliveries, 0),
          totalQuantity: deliveries.reduce((sum, d) => sum + d.totalQuantity, 0)
        }
      });
    });
  });
});

// Monthly report
app.get('/api/reports/monthly', (req, res) => {
  db.query(`
    SELECT 
      DATE_FORMAT(shipmentDate, '%Y-%m') as month,
      COUNT(*) as totalShipments,
      COUNT(DISTINCT supplierCode) as uniqueSuppliers
    FROM shipment 
    WHERE shipmentDate >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    GROUP BY DATE_FORMAT(shipmentDate, '%Y-%m')
    ORDER BY month DESC
  `, (err, shipments) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query(`
      SELECT 
        DATE_FORMAT(deliveryDate, '%Y-%m') as month,
        COUNT(*) as totalDeliveries,
        SUM(quantityDelivered) as totalQuantity
      FROM delivery 
      WHERE deliveryDate >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE_FORMAT(deliveryDate, '%Y-%m')
      ORDER BY month DESC
    `, (err, deliveries) => {
      if (err) return res.status(500).json({ error: err.message });
      
      res.json({
        reportType: 'monthly',
        period: 'Last 30 days',
        shipments: shipments,
        deliveries: deliveries,
        summary: {
          totalShipments: shipments.reduce((sum, s) => sum + s.totalShipments, 0),
          totalDeliveries: deliveries.reduce((sum, d) => sum + d.totalDeliveries, 0),
          totalQuantity: deliveries.reduce((sum, d) => sum + d.totalQuantity, 0)
        }
      });
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`CORS enabled for: ${allowedOrigins.join(', ')}`);
  console.log('\nDatabase tables connected:');
  console.log('  - users table');
  console.log('  - supplier table');
  console.log('  - shipment table');
  console.log('  - delivery table');
});