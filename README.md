# 🖨️ PrintMate Kiosk (Raspberry Pi Edition)

![PrintMate](https://img.shields.io/badge/Status-Active-success)
![Hardware](https://img.shields.io/badge/Hardware-Raspberry%20Pi-C51A4A)
![Node.js](https://img.shields.io/badge/Node.js-14.x_or_higher-green)
![Express](https://img.shields.io/badge/Express-4.x-blue)

PrintMate is a lightweight, modern web-based kiosk application specifically designed to run on a **Raspberry Pi**. It enables users to upload documents (PDFs and Images), calculates print costs dynamically, accepts secure payments via Razorpay, and automatically prints the document using the local CUPS print server on the Raspberry Pi.

---

## ✨ Features

- **🍓 Raspberry Pi Optimized:** Lightweight server designed to run flawlessly on Raspberry Pi hardware (Zero W, 3B, 4, or 5).
- **🖨️ Native CUPS Integration:** Uses the native Linux `lp` command to seamlessly interface with the Raspberry Pi's CUPS print server.
- **📄 Smart Document Parsing:** Automatically detects the number of pages in a PDF using `pdf.js`.
- **💰 Dynamic Pricing:** Calculates the total cost based on the number of copies, pages, and print type (Black & White vs. Color).
- **💳 Payment Gateway:** Integrated with Razorpay for secure digital transactions.

---

## 🛠️ Tech Stack & Requirements

- **Hardware:** Raspberry Pi (any model with network/USB capabilities to connect to a printer).
- **OS:** Raspberry Pi OS (formerly Raspbian) or any Debian-based Linux.
- **Print Server:** CUPS (Common UNIX Printing System).
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, PDF.js
- **Backend:** Node.js, Express.js

---

## 🚀 Getting Started

### 1. Prerequisites (Raspberry Pi Setup)

Before running the app, make sure your Raspberry Pi has Node.js and CUPS installed.

**Install CUPS & Node.js:**
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install CUPS
sudo apt install cups -y

# Add pi user to the lpadmin group
sudo usermod -a -G lpadmin pi

# Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

> **Note:** After installing CUPS, you must add your USB or Network printer through the CUPS web interface (usually accessible at `http://localhost:631` on the Pi) and find its exact queue name using the command `lpstat -p`.

### 2. Installation

Clone the repository to your Raspberry Pi and install the Node dependencies:

```bash
# Clone the repository
git clone https://github.com/yourusername/PrintMate.git

# Navigate into the project directory
cd PrintMate

# Install the Node.js dependencies
npm install
```

### 3. Configuration

Create a `.env` file in the root directory. You can use the provided template:

```bash
cp .env.example .env
```

Open the `.env` file (`nano .env`) and configure your environment variables:

```env
# Your Razorpay Test/Live Key ID
RAZORPAY_KEY_ID=your_razorpay_key_id_here

# The exact name of your local printer on the Pi (e.g., HP_M1213)
PRINTER_NAME=HP_M1213

# Port to run the PrintMate server on
PORT=3000
```

### 4. Running the Application

Start the PrintMate server:

```bash
npm start
```

The application will be accessible at `http://<YOUR_PI_IP_ADDRESS>:3000` from any device on the same network!

---

## 📁 Project Structure

```text
PrintMate/
├── public/                 # Static frontend assets
│   └── index.html          # Main User Interface
├── .env                    # Environment variables (ignored in Git)
├── .env.example            # Environment variables template
├── .gitignore              # Files & folders ignored by Git
├── package.json            # Project dependencies and scripts
└── server.js               # Express server and print logic
```

---

## ⚙️ Running Automatically on Boot (Optional)

If you are setting this up as a permanent Kiosk, you may want PrintMate to start automatically when the Raspberry Pi boots up. We recommend using `pm2`:

```bash
# Install pm2 globally
sudo npm install -g pm2

# Start the server with pm2
pm2 start server.js --name "printmate"

# Setup pm2 to start on boot
pm2 startup
# (Run the command that pm2 outputs on the screen)

# Save the current pm2 list
pm2 save
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
