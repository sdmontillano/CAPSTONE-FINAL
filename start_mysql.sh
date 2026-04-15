#!/bin/bash
sudo rm -f /run/mysqld/mysqld.pid
sudo /usr/sbin/mysqld --user=mysql &
sleep 5
pgrep -l mysql
echo "MySQL started"
