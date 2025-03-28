const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json()); // To handle JSON data from POST requests
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true })); // For form submissions

// Serve static files from the frontend folder
app.use(express.static(path.join(__dirname, "../frontend")));

// MySQL Database Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",  // Replace with your actual MySQL root password
  database: "FluffyNut",
  port: 3306  // Use the correct MySQL port number
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    return;
  }
  console.log("Connected to MySQL database!");
});


// Root Route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Contact Form Submission API
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;
  const query = "INSERT INTO contact_submissions (name, email, message) VALUES (?, ?, ?)";
  db.query(query, [name, email, message], (err, result) => {
    if (err) {
      console.error("Error inserting contact submission:", err.message);  // Log full error message
      res.status(500).send("Error saving contact submission");
    } else {
      console.log("Contact submission sent successfully!");
      res.status(200).json({ message: "Contact submission sent successfully" });
    }
  });
});

// Adoption Request API
app.post("/api/adopt", (req, res) => {
  const { name, phone, email, animalName } = req.body;
  const query = "INSERT INTO adoption_requests (name, phone, email, animal_name) VALUES (?, ?, ?, ?)";
  db.query(query, [name, phone, email, animalName], (err, result) => {
    if (err) {
      console.error("Error inserting adoption request:", err);
      res.status(500).send("Error saving adoption request");
    } else {
      res.status(200).json({ message: "Adoption request submitted successfully" });
    }
  });
});

// Volunteer Registration API
app.post("/api/volunteer", (req, res) => {
  const { name, email, phone, skills } = req.body;
  const query = "INSERT INTO volunteers (name, email, phone, skills) VALUES (?, ?, ?, ?)";
  db.query(query, [name, email, phone, skills], (err, result) => {
      if (err) {
          console.error("Error inserting volunteer data:", err);
          res.status(500).send("Error saving volunteer data");
      } else {
          console.log("Volunteer registration submitted successfully!");
          res.status(200).send("Volunteer registration submitted successfully");
      }
  });
});


