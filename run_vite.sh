#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
nvm use 18
echo "Node: $(which node)"
echo "Node version: $(node -v)"
echo "Yarn version: $(yarn -v)"
cd ~/frappe-bench/apps/pos/rg28-pos
yarn dev 2>&1
