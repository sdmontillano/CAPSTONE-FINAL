#!/bin/bash
set -e

echo "=== Frappe POS Setup Script ==="
echo "Started at: $(date)"

# Update packages
echo "[1/7] Updating package lists..."
sudo apt-get update -qq

# Install system dependencies
echo "[2/7] Installing Node.js 18.x..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "[3/7] Installing Redis..."
sudo apt-get install -y redis-server

echo "[4/7] Installing MariaDB..."
sudo apt-get install -y mariadb-server mariadb-client
sudo service mysql start || true

echo "[5/7] Installing other dependencies..."
sudo apt-get install -y git curl libffi-dev libssl-dev libfontconfig1

echo "[6/7] Installing wkhtmltopdf..."
sudo apt-get install -y wkhtmltopdf

echo "[7/7] Installing Python packages..."
pip3 install frappe-bench --quiet

echo ""
echo "=== Installation Complete! ==="
echo "Run: bench init frappe-bench"
