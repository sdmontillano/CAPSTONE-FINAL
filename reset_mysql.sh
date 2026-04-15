#!/bin/bash
sudo service mysql stop 2>/dev/null
sleep 2
sudo pkill -9 mysql 2>/dev/null
sleep 1
sudo rm -f /run/mysqld/mysqld.pid
sudo rm -f /var/lib/mysql/*.pid
sudo /usr/sbin/mysqld --skip-grant-tables --skip-networking &
sleep 5
mysql -u root -e "FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED BY ''; GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost' WITH GRANT OPTION;"
sudo /usr/sbin/mysqld --skip-grant-tables --skip-networking &
sleep 3
pgrep -l mysql
