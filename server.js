require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const { exec } = require("child_process");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ⚙️ CONFIG
const PRINTER = process.env.PRINTER_NAME || "HP_M1213";
const PORT = process.env.PORT || 3000;
let pendingFile = null;
let pendingCopies = 1;

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

// ⚙️ GET CONFIG FOR CLIENT
app.get("/config", (req, res) => {
  res.json({ razorpayKeyId: process.env.RAZORPAY_KEY_ID });
});

// 📁 Upload
app.post("/upload", upload.single("file"), (req, res) => {
  pendingFile = req.file.path;
  pendingCopies = parseInt(req.body.copies) || 1;

  console.log("📁 File uploaded:", pendingFile);
  res.json({ success: true });
});

// 🖨️ DEMO PRINT (NO PAYMENT VERIFICATION)
app.post("/demo-print", (req, res) => {

  if (!pendingFile) {
    return res.json({ success: false, message: "No file" });
  }

  const cmd = `lp -d ${PRINTER} -n ${pendingCopies} "${pendingFile}"`;

  console.log("🖨️ Printing:", cmd);

  exec(cmd, (err, stdout) => {
    if (err) {
      console.log("❌ Print error:", err.message);
      return res.json({ success: false });
    }

    console.log("✅ Printed:", stdout);

    fs.unlink(pendingFile, ()=>{});
    pendingFile = null;

    res.json({ success: true });
  });
});

// 🚀 START
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 PrintMate running on port ${PORT}`);
});