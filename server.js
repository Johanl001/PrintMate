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
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
let pendingFile = null;
let pendingCopies = 1;
let sessionTimer = null;

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// 🧹 Clean up stale uploads older than 5 minutes
function cleanStaleUploads() {
  const dir = "uploads";
  if (!fs.existsSync(dir)) return;
  const now = Date.now();
  fs.readdirSync(dir).forEach((file) => {
    const filePath = `${dir}/${file}`;
    try {
      const stat = fs.statSync(filePath);
      if (now - stat.mtimeMs > 5 * 60 * 1000) {
        fs.unlinkSync(filePath);
        console.log("🧹 Cleaned stale upload:", file);
      }
    } catch (e) {}
  });
}
cleanStaleUploads();
setInterval(cleanStaleUploads, 60 * 1000); // check every minute

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Only PDF, JPG, and PNG are allowed."));
    }
  },
});

// ⚙️ GET CONFIG FOR CLIENT
app.get("/config", (req, res) => {
  res.json({ razorpayKeyId: process.env.RAZORPAY_KEY_ID });
});

// 🖨️ GET PRINTER STATUS
app.get("/printer-status", (req, res) => {
  exec(`lpstat -p ${PRINTER}`, (err, stdout) => {
    if (err) {
      return res.json({ status: "offline", message: "Printer not found or offline" });
    }
    const isIdle = stdout.includes("idle");
    const isDisabled = stdout.includes("disabled");
    res.json({
      status: isDisabled ? "disabled" : isIdle ? "ready" : "busy",
      message: stdout.trim(),
    });
  });
});

// 📁 Upload
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  pendingFile = req.file.path;
  pendingCopies = parseInt(req.body.copies) || 1;

  // Reset session timer
  if (sessionTimer) clearTimeout(sessionTimer);
  sessionTimer = setTimeout(() => {
    if (pendingFile) {
      fs.unlink(pendingFile, () => {});
      pendingFile = null;
      console.log("🧹 Session expired, file cleaned");
    }
  }, 60 * 1000);

  console.log("📁 File uploaded:", pendingFile);
  res.json({
    success: true,
    fileName: req.file.originalname,
    fileSize: req.file.size,
  });
});

// Handle multer errors
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "File too large. Maximum size is 25MB.",
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

// 🖨️ DEMO PRINT (NO PAYMENT VERIFICATION)
app.post("/demo-print", (req, res) => {
  if (!pendingFile) {
    return res.json({ success: false, message: "No file to print" });
  }

  const cmd = `lp -d ${PRINTER} -n ${pendingCopies} "${pendingFile}"`;

  console.log("🖨️ Printing:", cmd);

  exec(cmd, (err, stdout) => {
    if (err) {
      console.log("❌ Print error:", err.message);
      return res.json({ success: false, message: err.message });
    }

    console.log("✅ Printed:", stdout);

    // Clear session timer
    if (sessionTimer) clearTimeout(sessionTimer);

    fs.unlink(pendingFile, () => {});
    pendingFile = null;

    res.json({ success: true });
  });
});

// 🔄 RESET SESSION
app.post("/reset", (req, res) => {
  if (pendingFile) {
    fs.unlink(pendingFile, () => {});
    pendingFile = null;
  }
  if (sessionTimer) clearTimeout(sessionTimer);
  console.log("🔄 Session reset");
  res.json({ success: true });
});

// 🚀 START
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 PrintMate running on port ${PORT}`);
});