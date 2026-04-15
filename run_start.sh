#!/bin/bash
cd /home/amergani/frappe-bench
source /home/amergani/.nvm/nvm.sh
nvm use 18
export PATH=/home/amergani/.local/bin:$PATH
bench start
