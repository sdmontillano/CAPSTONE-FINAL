#!/bin/bash
export PATH=/home/amergani/.local/bin:$PATH
cd /home/amergani/frappe-bench
bench serve --port 8006 --site test2
