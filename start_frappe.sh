#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
nvm use 18
export PATH="$HOME/.local/bin:$PATH"
cd ~/frappe-bench
bench start > /tmp/bench.log 2>&1 &
echo "Bench started, PID: $!"
sleep 8
tail -50 /tmp/bench.log
