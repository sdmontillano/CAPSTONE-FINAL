#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
nvm use 18
cd ~/frappe-bench/apps/pos/rg28-pos
nohup yarn dev > /tmp/vue_frontend.log 2>&1 &
sleep 8
tail -50 /tmp/vue_frontend.log
echo ""
echo "=== Checking port ==="
netstat -tlnp 2>/dev/null | grep 8080 || ss -tlnp | grep 8080
