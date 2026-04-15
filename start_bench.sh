#!/bin/bash
export PATH=$HOME/.local/bin:$PATH
cd ~/frappe-bench
bench start > /tmp/bench.log 2>&1 &
echo "Bench started"
sleep 5
ps aux | grep -E 'gunicorn|vite|node' | grep -v grep
