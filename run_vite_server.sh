#!/bin/bash
source /home/amergani/.nvm/nvm.sh
nvm use 18
cd /home/amergani/frappe-bench/apps/pos/rg28-pos
exec yarn dev
