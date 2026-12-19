#!/bin/sh

#ip addr flush dev eth0

#ip addr add 192.168.30.10/24 dev eth0

ip link set eth0 up

ip route del default
ip route add default via 192.168.30.10
ip route del 192.168.30.0/24

