#!/bin/sh

ip route del default
ip route add default via 192.168.30.10
ip route del 192.168.30.0/24


nginx

sleep infinity
