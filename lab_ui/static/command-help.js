// コマンド解説の設定です。ここに項目を追加・編集すると、解説とショートカットが画面に反映されます。
// command: 実行するコマンド、label: ボタン名、title: 解説の見出し、description: 解説本文
window.commandHelp = [
  {
    command: 'ping 192.168.30.40',
    label: 'ping',
    type: ['situation','survey','check'],
    description: `
<strong>＜使い方＞</strong>
ping ＜ipアドレス＞

<strong>＜オプション＞</strong>
-c <回数>　指定回数だけ送信する。
-i <秒数>　指定間隔で送信する。


<strong>＜何を確認できるか＞</strong>
・指定したipアドレスの機器から応答が返ってくるか。
・パケットの送信から応答までの時間。
・送信したパケットのうち、応答がなかった割合。

<strong>＜結果＞</strong>
<strong>成功</strong>
PING 192.168.30.40 (192.168.30.40) 56(84) bytes of data.
64 bytes from 192.168.30.40: icmp_seq=1 ttl=61 time=0.319 ms
64 bytes from 192.168.30.40: icmp_seq=2 ttl=61 time=0.425 ms
64 bytes from 192.168.30.40: icmp_seq=3 ttl=61 time=0.162 ms

--- 192.168.30.40 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 1998ms
rtt min/avg/max/mdev = 0.162/0.302/0.425/0.108 ms

応答が返ってきているため、対象機器まで通信ができている。

<strong>失敗１</strong>
ping 192.168.30.40
ping: connect: Network is unreachable

この宛先に送るためのネットワーク経路が存在しない可能性があります。
→ 通信先までの経路設定を確認しましょう。

<strong>失敗２</strong>
From 192.168.1.10 icmp_seq=1 Destination Host Unreachable

この宛先への通信に失敗しています。
→ 通信先までの経路設定や宛先ネットワークの状態を確認しましょう。

<strong>失敗３</strong>
PING 192.168.30.40 (192.168.30.40) 56(84) bytes of data.
^C
--- 192.168.30.40 ping statistics ---
6 packets transmitted, 0 received, 100% packet loss, time 5234ms

パケットが送信されたが、応答を受信できていません。
→ どの通信経路で、どこまでパケットが届いているかを確認しましょう。`,
  },
  {
    command: 'traceroute 192.168.30.40',
    label: 'traceroute',
    type: ['situation','suvey','check'],
    description: `
<strong>＜使い方＞</strong>
traceroute ＜ipアドレス＞

<strong>＜オプション＞</strong>
-n　　　　　 ipアドレスをホスト名に変換せずに表示する。
-m ＜回数＞　最大ホップ数を指定する。
-p ＜番号＞　使用する宛先ポート番号を指定する。
-I　　　　　 UDPからICMP ECHOを使用する。
-T　　　　　 UDPからTCP SYNを使用する。

<strong>＜何を確認できるか＞</strong>
・指定したipアドレスの機器までのネットワーク経路。
・各ホップにおける応答時間。

<strong>＜結果＞</strong>
<strong>成功</strong>
# traceroute 192.168.30.40
traceroute to 192.168.30.40 (192.168.30.40), 30 hops max, 60 byte packets
 1  192.168.20.10 (192.168.20.10)  4.424 ms  3.094 ms  1.947 ms
 2  192.168.12.10 (192.168.12.10)  1.845 ms  1.666 ms  1.605 ms
 3  192.168.13.20 (192.168.13.20)  1.575 ms  0.987 ms  0.920 ms
 4  192.168.30.40 (192.168.30.40)  0.837 ms  0.453 ms  0.336 ms

宛先ipアドレスから応答が返されており、通信経路と各ホップの応答時間が確認できています。

<strong>失敗1</strong>
# traceroute 192.168.30.40
traceroute to 192.168.30.40 (192.168.30.40), 30 hops max, 60 byte packets
 1  192.168.20.10 (192.168.20.10)  0.966 ms  0.052 ms  0.050 ms
 2  192.168.12.10 (192.168.12.10)  0.069 ms  0.021 ms  0.021 ms
 3  192.168.12.10 (192.168.12.10)  3066.954 ms !H  3066.848 ms !H  3066.813 ms !H

!Hは、Host Unreachableでホスト到達不能を示す応答を表します。
経路上の機器から、宛先ipアドレスに到達できないことを示す応答が返されています。
→　応答を返した機器のルーティングテーブルを確認し、宛先ネットワークへの経路設定や転送先を調べましょう。

<strong>失敗2</strong>
# traceroute 192.168.30.40
traceroute to 192.168.30.40 (192.168.30.40), 30 hops max, 60 byte packets
 1  192.168.20.10 (192.168.20.10)  0.914 ms  0.846 ms  0.833 ms
 2  192.168.12.10 (192.168.12.10)  0.822 ms  0.786 ms  0.769 ms
 3  192.168.20.1 (192.168.20.1)  0.754 ms  0.252 ms  0.206 ms
 4  * * *
 5  * * *

＊は規定時間内に応答を受信できなかったことを表します。
途中のルータが応答を返さない設定になっている場合や、通信経路に問題がある場合などに発生します。
→　ルータの状態や宛先ネットワークの経路設定を確認しましょう。

<strong>失敗3</strong>
# traceroute 192.168.30.40
traceroute to 192.168.30.40 (192.168.30.40), 30 hops max, 60 byte packets
connect: Network is unreachable

宛先への通信経路が見つからず、パケットを送信できない状態です。
送信元のルーティングテーブルに該当する経路がない場合などに発生します。
→　送信元のルーティングテーブルを確認し、宛先ネットワークへの経路やデフォルトルートの設定を調べましょう。
`,
  },
  {
    command: 'dig example.test',
    label: 'dig',
    type: ['situation','survey','check'],
    description: `
<strong>＜使い方＞</strong>
dig <ドメイン名>

<strong>＜オプション＞</strong>
＠＜dnsサーバ＞　　問い合わせ先のdnsサーバを指定
-x ＜ipアドレス＞　　ipアドレスに対応するドメイン名の逆引き
+trace 　　　　　　ルートDNSサーバーから順に問い合わせ、名前解決の経路を確認する
+short　　　　　 　問い合わせ結果を簡潔に表示

<strong>＜何を確認できるか＞</strong>
・ドメイン名とipアドレスの対応関係。
・問い合わせの応答時間。
・問い合わせに応答したDNSサーバ。
・問い合わせの応答状態。

<strong>＜結果＞</strong>
<strong>成功</strong>
# dig example.test

; <<>> DiG 9.18.39-0ubuntu0.24.04.5-Ubuntu <<>> example.test
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 57320
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
; COOKIE: 537f07a66bd18d9f010000006ae48cd8b76ce4930573ddb6 (good)
;; QUESTION SECTION:
;example.test.			IN	A

;; ANSWER SECTION:
example.test.		86400	IN	A	192.168.30.40

;; Query time: 0 msec
;; SERVER: 192.168.30.30#53(192.168.30.30) (UDP)
;; WHEN: Fri Oct 30 12:26:00 UTC 2026
;; MSG SIZE  rcvd: 85

statusがNOERRORとなっており、問い合わせが正常に処理されています。
また、ANSWER SECTIONにAレコードとして、ドメイン名と対応するipアドレスが表示されています。

<strong><失敗1></strong>
# dig example.test

; <<>> DiG 9.18.39-0ubuntu0.24.04.5-Ubuntu <<>> example.test
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 45070
;; flags: qr rd ra ad; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
; COOKIE: ef3020671b84327f010000006ae48daad57957e4afbece71 (good)
;; QUESTION SECTION:
;example.test.			IN	A

;; AUTHORITY SECTION:
.			10800	IN	SOA	a.root-servers.net. nstld.verisign-grs.com. 2026103000 1800 900 604800 86400

;; Query time: 590 msec
;; SERVER: 192.168.30.30#53(192.168.30.30) (UDP)
;; WHEN: Fri Oct 30 12:29:30 UTC 2026
;; MSG SIZE  rcvd: 144

statusがNXDOMAINとなっており、問い合わせたドメイン名が存在しないことを示す応答が返されています。
→　ドメイン名にタイプミスが無いか確認をし、DNSサーバーのレコード設定や名前解決の設定を調べましょう。

<strong>失敗2</strong>
# dig example.test
;; communications error to 192.168.30.30#53: timed out
;; communications error to 192.168.30.30#53: timed out
;; communications error to 192.168.30.30#53: timed out

; <<>> DiG 9.18.39-0ubuntu0.24.04.5-Ubuntu <<>> example.test
;; global options: +cmd
;; no servers could be reached

timud outとなっており、DNSサーバから応答が得られていません。
→　DNSサーバーへの疎通状況や、DNSサービスの稼働状態、ポート53への通信が許可されているかを確認しましょう。
`,
  },
  {
    command: 'curl example.test',
    label: 'curl',
    type: ['situation','survey','check'],
    description: `
<strong>＜使い方＞</strong>
curl ＜URL＞

<strong>＜オプション＞</strong>
-i　　　　　　　　レスポンスヘッダーと本文の表示。
-v　　　　　　　　リクエスト・レスポンスや接続処理などの通信の詳細情報の表示。
-X　＜メソッド＞　　GETやPOSTなどのHTTPメソッドを指定。
-o　＜ファイル名＞　取得したデータを指定したファイル名で保存。

＜何を確認できるか＞
・webサーバとのHTTP通信が正常に行えるか。
・HTTPステータスコードやレスポンスヘッダーの内容。
・HTTPレスポンスとして返されたwebページなどのデータ。
・接続先や通信処理に関する詳細情報。

<strong>＜結果＞</strong>
<strong>成功</strong>
# curl example.test
＜!DOCTYPE html＞
＜html＞
＜head＞
＜title＞Network Training Web Server＜/title＞
＜/head＞
＜body＞
＜h1＞Network Troubleshooting Training＜/h1＞
＜p＞Web Server is running.＜/p＞
＜/body＞
＜/html＞

指定したURLへのHTTPリクエストが処理され、WebサーバーからHTMLデータが返されています。

<strong>失敗1</strong>
# curl example.test
curl: (7) Failed to connect to example.test port 80 after 3 ms: Couldn't connect to server

TCP接続の確立に失敗しており、指定したサーバのポート番号への接続に失敗しています。
→　webサーバの稼働状態や待ち受けポート、ネットワーク経路などを確認しましょう。

<strong>失敗2</strong>
# curl example.test
curl: (6) Could not resolve host: example.test

指定したドメイン名の名前解決に失敗しています。
→　指定したURLのタイプミスが無いか確認し、DNSサーバの状態やネットワーク経路を確認しましょう。

<strong>失敗3</strong>
# curl example,test
curl: (3) URL rejected: Bad hostname

指定したURLの形式が正しくないため、リクエストを実行できていません。
→　指定したURLのタイプミスが無いか、URLの書式やコマンドの構文が正しいか確認しましょう。
`,
  },
  {
    command: 'ip route',
    label: 'ip route',
    type: ['survey','fix'],
    description: `
<strong>＜使い方＞</strong>
ip route <オプション>

<strong>＜オプション＞</strong>
show　　　　　　　　　　　　　　　　　　　　　　　　　　ルーティングテーブルを表示。
add default via ＜ipアドレス＞
add ＜ipアドレス/プレフィックス長＞ 
　　via ＜ipアドレス/プレフィックス長＞  dev ＜インターフェース名＞　 指定した宛先ネットワークへの経路の追加。
del default via ＜ipアドレス＞
del ＜ipアドレス/プレフィックス長＞　　　　　　　　　　　　　　指定した宛先ネットワークへの経路の削除。
get ＜ipアドレス＞　　　　　　　　　　　　　　　　　　　　指定したipアドレスへの経路で使用される経路の表示。

<strong>＜何ができるか＞</strong>
・ルーティングテーブルに登録されている経路の確認。
・宛先ネットワークへの経路の追加・削除。
・特定のIPアドレスへの通信で使用される経路の確認。

<strong>＜結果＞</strong>
<strong>成功1</strong>
# ip route show
default via 192.168.20.10 dev eth0 
192.168.20.0/24 dev eth0 proto kernel scope link src 192.168.20.20 

ルーティングテーブルに登録されている経路を確認できます。
　default　個別の経路が登録されていない宛先への通信に使用するデフォルトルート
  　via　　　通信を転送する先のipアドレス
  　dev　　　使用するインターフェース
  　src　　　経路を使用する際の送信元ipアドレス
この結果では、192.168.20.0/24 宛ての通信は eth0 から直接送信し、
それ以外の宛先への通信は 192.168.20.10 を経由することが分かります。

<strong>成功2</strong>
# ip route add 192.168.40.0/24 via 192.168.20.10 dev eth0
# ip route del 192.168.40.0/24

エラーが表示されず、指定した宛先ネットワークへの経路の追加・削除処理が実行されています。

<strong>失敗1</strong>
# ip route add 192.168.30.0/24 via 192.168.30.1 dev eth0
Error: Nexthop has invalid gateway.

指定したゲートウェイが、使用するインターフェースから到達可能な経路として認識されていないため、経路を追加できていません。
→　ゲートウェイのIPアドレスや、指定したインターフェースのIPアドレス・ネットワーク設定を確認しましょう。

<strong>失敗2</strong>
# ip route del 192.168.40.0/24
RTNETLINK answers: No such process

指定した宛先ネットワークへの経路がルーティングテーブルに存在しないため、削除できていません。
→　削除対象の経路やプレフィックス長が正しいか確認しましょう。
`,
  },
  {
    command: 'show ip route',
    label: 'show ip route',
    type: ['situation','survey'],
    description: `
<strong>＜使い方＞</strong>
show ip route

<strong>＜オプション＞</strong>
static　　　　　静的ルートの表示。
connected　　　直接接続されている経路の表示
＜ipアドレス＞　 指定したipアドレスに関する経路の表示。

<strong>＜何ができるか＞</strong>
・ルータで使用するコマンド
・ルーティングテーブルに登録されている経路の確認。
・経路の宛先ネットワークやネクストホップの確認。

<strong>＜結果＞</strong>
<strong>成功</strong>
Router1# show ip route
Codes: K - kernel route, C - connected, S - static, R - RIP,
       O - OSPF, I - IS-IS, B - BGP, E - EIGRP, N - NHRP,
       T - Table, v - VNC, V - VNC-Direct, A - Babel, F - PBR,
       f - OpenFabric,
       > - selected route, * - FIB route, q - queued, r - rejected, b - backup
       t - trapped, o - offload failure

K>* 0.0.0.0/0 [0/0] via 10.0.10.1, eth0, 00:19:57
C>* 10.0.10.0/24 is directly connected, eth0, 00:19:57
C>* 192.168.12.0/24 is directly connected, eth1, 00:19:57
C>* 192.168.13.0/24 is directly connected, eth2, 00:19:57
S>* 192.168.20.0/24 [1/0] via 192.168.12.20, eth1, weight 1, 00:19:56
S>* 192.168.30.0/24 [1/0] via 192.168.13.20, eth2, weight 1, 00:19:56

ルーティングテーブルに登録されている経路を確認できます。
　C　　直接接続されているネットワークの経路
  　S　　静的ルートとして設定された経路
  　via　通信を転送する先のipアドレス
この結果では、192.168.30.0/24宛ての通信は、eth2のインターフェースから192.168.13.20を経由するとなります。

<strong>失敗</strong>
Router1# show ip route 192.168.30.0/24
Routing entry for 192.168.30.0/24
  Known via "static", distance 1, metric 0, best
  Last update 00:24:45 ago
  * 192.168.13.20, via eth2, weight 1

指定したネットワークへの経路がルーティングテーブルに登録されていません。
→　静的ルートの設定などのルーティング経路を確認しましょう。

`,
  },
  {
    command: 'nslookup example.test',
    label: 'nslookup',
    type: ['situation','check'],
    description:`
<strong>＜使い方＞</strong>
nslookup ＜ドメイン名＞

<strong><オプション></strong>
引数なし　　　　　　　　　　　　　　　　　対話モードに入り、exitで終了
server　　　　　　　　　　　　　　　　　　対話モードで、現在使用中のDNSサーバを確認
server ＜DNSサーバーのIPまたはホスト名＞　　　　問い合わせ先のDNSサーバーの変更
-type=＜種類＞　　　　　　　　　　　　　　取得するDNSレコードの種類を指定
-debug　　　　　　　　　　　　　　　　　 詳細なパケット情報を出力
-recurse　　　　　　　　　　　　　　　　　再帰的な問い合わせを行う

<strong>＜何を確認できるか＞</strong>
・ドメイン名とipアドレスの対応関係。
・DNSレコードの情報
・問い合わせ先のDNSサーバ

<strong><結果></strong>
<strong>成功</strong>
# nslookup example.test
Server:		192.168.30.30
Address:	192.168.30.30#53

Name:	example.test
Address: 192.168.30.40

問い合わせ先のDNSサーバから応答を受信し、対応するipアドレスを確認できています。

<strong>失敗1</strong>
# nslookup example.test
Server:		192.168.30.30
Address:	192.168.30.30#53

** server can't find example.test: NXDOMAIN

DNSサーバーから、問い合わせたドメイン名が存在しないことを示す応答が返されています。
→　ドメイン名にタイプミスが無いか確認をし、DNSサーバーのレコード設定や名前解決の設定を調べましょう。

<strong>失敗2</strong>
# nslookup example.test
;; communications error to 192.168.30.30#53: timed out
;; communications error to 192.168.30.30#53: timed out
;; communications error to 192.168.30.30#53: timed out
;; no servers could be reached

DNSサーバに問い合わせをしたが、規定時間内に応答を受信できず、名前解決に失敗しています。
→　DNSサーバーへの疎通状況や、DNSサービスの稼働状態、ポート53への通信が許可されているかを確認しましょう。

`,
  },
  {
    command: 'ip addr',
    label: 'ip addr',
    type: ['survey','fix'],
    description:`
<strong>＜使い方＞</strong>
ip addr

<strong>＜オプション＞</strong>
show　　　　　　　　　　　　　　　　　　　　　　　インターフェースに設定されているipアドレスを表示。
add ＜ipアドレス/プレフィックス長＞ dev ＜インターフェース名＞　指定したインターフェースにipアドレスを追加。
del ＜ipアドレス/プレフィックス長＞ dev ＜インターフェース名＞　指定したインターフェースのipアドレスを削除。

<strong>＜何ができるか＞</strong>
・各インターフェースに設定されているipアドレスの確認。
・インターフェースへのipアドレスの追加・削除。

<strong>＜結果＞</strong>
<strong>成功1</strong>
# ip addr show
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host
       valid_lft forever preferred_lft forever
43: eth0@if44: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default
    link/ether 02:42:c0:a8:14:14 brd ff:ff:ff:ff:ff:ff link-netnsid 0
    inet 192.168.20.20/24 brd 192.168.20.255 scope global eth0
       valid_lft forever preferred_lft forever

各インターフェースに設定されているipアドレスを確認できています。
　lo　　　　　　　ループバックインターフェースで自分自身との通信に使用します
　eth0　　　　　　インターフェースの名前です
　status　　　　    　インターフェースの状態を示しています
　link/　　　　　　 リンクの形式を示しています
　inet　　　　　　　付与されているipv4です
　192.168.20.20/24　設定されているipアドレスです
　UP　　　　　　　インターフェースが有効な状態になっています
　LOWER_UP　　　物理層などの下位層が有効な状態になっています

<strong>成功2</strong>
# ip addr add 192.168.20.30/24 dev eth0

コマンド実行後にエラーが表示されず、指定したipアドレスの追加・削除処理が実行されています。

<strong>失敗1</strong>
# ip addr add 192.168.20.30 dev eth1
Cannot find device "eth1"

指定したインターフェース名が存在しないため、ipアドレスを追加できていません。
→　インターフェース名が正しいか確認しましょう。

<strong>失敗2</strong>
# ip addr del 192.168.20.10 dev eth0
Warning: Executing wildcard deletion to stay compatible with old scripts.
         Explicitly specify the prefix length (192.168.20.10/32) to avoid this warning.
         This special behaviour is likely to disappear in further releases,
         fix your scripts!
Error: ipv4: Address not found.

指定したipアドレスがインターフェースに設定されていないため、削除できていません。
また、プレフィックス長が指定されていないため、警告が表示されています。
→　削除対象のipアドレスとプレフィックス長を確認してから、正しい情報を指定しましょう。
`,
  },
  {
    command: 'ip link',
    label: 'ip link',
    type: ['survey','fix'],
    description:`
<strong>＜使い方＞</strong>
ip link

<strong>＜オプション＞</strong>
show　　　　　　　　　　　　インターフェースの状態を表示。
set <インターフェース名> up/down　指定したインターフェースの起動または停止。

<strong>＜何ができるか＞</strong>
・各インターフェースの状態の確認。
・インターフェースの起動と停止。

<strong>＜結果＞</strong>
<strong>成功1</strong>
# ip link show
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
13: eth0@if14: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP mode DEFAULT group default 
    link/ether 02:42:c0:a8:14:14 brd ff:ff:ff:ff:ff:ff link-netnsid 0

各インターフェースの状態を確認できています。
　lo　　　　　　ループバックインターフェースで自分自身との通信に使用します
　eth0　　　　　インターフェースの名前です
　status　　　　    インターフェースの状態を示しています
　link/　　　　　 リンクの形式を示しています

<strong>成功2</strong>
# ip link set eth0 up

コマンド実行後にエラーが表示されず、指定したインターフェースの起動処理が実行されています。

<strong>失敗</strong>
# ip link set eth1 up
Cannot find device "eth1"

指定したインターフェース名が存在しないため、インターフェースの起動ができていません。
→　インターフェース名が正しいか確認しましょう。
`,
  },
  {
    command: 'show interface',
    label: 'show interface',
    type: ['situation','survey'],
    description:`
<strong>＜使い方＞</strong>
show interface

<strong>＜オプション＞</strong>
brief　各インターフェースの状態とipアドレスの一覧を表示。

<strong>＜何が確認できるか＞</strong>
・ルータで使用するコマンド。
・インターフェースの状態。
・設定されているipアドレス。
・インターフェースのMACアドレス。

<strong>＜結果＞</strong>
<strong>成功</strong>
Router1# show interface
Interface eth0 is up, line protocol is up
  Link ups:       0    last: (never)
  Link downs:     0    last: (never)
  vrf: default
  index 19 metric 0 mtu 1500 speed 10000
  flags: <UP,BROADCAST,RUNNING,MULTICAST>
  Type: Ethernet
  HWaddr: 02:42:0a:00:0a:14
  inet 10.0.10.20/24
  Interface Type VETH
  Interface Slave Type None
  protodown: off
  Parent ifindex: 20

各インターフェースの状態を確認できます。
　Interface eth0 is up　インターフェースが有効な状態
　  line protocol is up　 通信可能なリンク状態
  　inet　　　　　　　　 設定されているIPv4
`,
  },
  {
    command: 'nginx',
    label: 'nginx',
    type: ['fix'],
    description:`
<strong>＜使い方＞</strong>
nginx

<strong>＜オプション＞</strong>
引数なし　 nginxの起動。
-s stop　　nginxを直ちに停止。
-s quit　　処理中のリクエストを完了させてから停止。
-s reload　設定ファイルの再度読み込み。
-t　　　　 設定ファイルの構文と参照ファイルのチェック。

<strong>＜何ができるか＞</strong>
・nginxの起動・停止・再読み込みなどの操作・制御。
・nginxの設定ファイルの構文確認。
・設定変更後の反映やwebサーバの動作管理。

<strong>＜結果＞</strong>
<strong>成功</strong>
# nginx

エラーが表示されず、nginxの起動処理が正常に実行されています。

<strong>失敗</strong>
# nginx
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address in use)
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address in use)
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address in use)
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address in use)
nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address in use)
nginx: [emerg] still could not bind()

nginxを起動しようとしたが、すでに別のプロセスが使用しているため、起動できていません。
→　使用しているプロセスを確認し、すでにwebサーバが起動していないかやポートの設定が重複していないかを調べましょう。
`,
  },
  {
    command: 'shutdown',
    label: 'shutdown',
    type: ['fix'],
    description:`
<strong>＜使い方＞</strong>
congigure terminal (conf t)　　　   　　　グローバル設定モードへ移行
interface ＜インターフェース名＞　 　　　　インターフェース設定モードへ移行
shutdown / no shutdown　　 　　　　 インターフェースの起動または停止
end　　　　　　　　　　　　　　　  　特権モードへ戻る
copy running-config startup-config　　設定変更の保存

<strong>＜何ができるか＞</strong>
・ルータで使用するコマンド。
・指定したインターフェースの起動・停止。

<strong>＜結果＞</strong>
<strong>成功</strong>
Router1# configure terminal
Router1(config)# interface eth0
Router1(config-if)# shutdown
Router1(config-if)# end
Router1# copy running-config startup-config
Note: this version of vtysh never writes vtysh.conf
Building Configuration...
Integrated configuration saved to /etc/frr/frr.conf
[OK]

インターフェースを停止する設定変更を行い、その設定の保存ができています。
`,
  },
  {
    command: 'ifconfig',
    label: 'ifconfig',
    type: ['situation','survey','fix'],
    description:`
<strong>＜使い方＞</strong>
ifconfig

<strong>＜オプション＞</strong>
引数なし　　　　　　　　　　　　　すべてのインターフェースの情報を表示。
＜インターフェース名＞　　　　　　　　 指定したインターフェースの情報を表示。
＜インターフェース名＞ up/down　　　　指定したインターフェースの起動または停止。
＜インターフェース名＞ ＜ipアドレス＞　　指定したインターフェースにipアドレスを設定。

<strong>＜何ができるか＞</strong>
・インターフェースの状態やipアドレスなどの確認。
・ipアドレスやサブネットマスクの設定。
・インターフェースの起動や停止。

<strong>＜結果＞</strong>
<strong>成功</strong>
# ifconfig
eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.20.20  netmask 255.255.255.0  broadcast 192.168.20.255
        ether 02:42:c0:a8:14:14  txqueuelen 0  (Ethernet)
        RX packets 16  bytes 1712 (1.7 KB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0

lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536
        inet 127.0.0.1  netmask 255.0.0.0
        inet6 ::1  prefixlen 128  scopeid 0x10<host>
        loop  txqueuelen 1000  (Local Loopback)
        RX packets 0  bytes 0 (0.0 B)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 0  bytes 0 (0.0 B)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0

インターフェースの状態やIPアドレス、通信状況などを確認できます。
　eth0　　インターフェース名
　UP　　　インターフェースが起動状態
　inet　　設定されているIPv4
　netmask サブネットマスク
　ether　 MACアドレス
　RX　　　受信したパケット数
　  TX　　　送信したパケット数

<strong>失敗</strong>
# ifconfig eth1 up
eth1: ERROR while getting interface flags: No such device

指定したインターフェース名が存在しないため、インターフェースの起動ができていません。
→　インターフェース名が正しいか確認しましょう。
`,
 },
 {
    command: 'ip route',
    label: 'ip route',
    type: ['fix'],
    description:`
<strong>＜使い方＞</strong>
congigure terminal (conf t)　　　   　　　　　　　　　　　　グローバル設定モードへ移行

ip route 0.0.0.0 0.0.0.0 ＜ネクストホップ＞　　　　　　　　　　defaultルートの追加
ip route ＜ipアドレス＞ ＜サブネットマスク＞ ＜ネクストホップ＞　　 staticルートの追加
no ip route 0.0.0.0 0.0.0.0 ＜ネクストホップ＞　　　　　　　　　defaultルートの削除
no ip route ＜ipアドレス＞ ＜サブネットマスク＞ ＜ネクストホップ＞　staticルートの削除

exit　　　　　　　　　　　　　　　　　　　　　　　　　特権モードへ戻る
copy running-config startup-config （copy run start）　　　設定変更の保存

<strong>＜何ができるか＞</strong>
・ルータで使用するコマンド。
・staticルーティングの追加・削除。

<strong>＜結果＞</strong>
<strong>成功</strong>
Router1# configure terminal
Router1(config)# ip route 192.168.40.0 255.255.255.0 192.168.13.20
Router1(config)# end
Router1# copy running-config startup-config
Note: this version of vtysh never writes vtysh.conf
Building Configuration...
Integrated configuration saved to /etc/frr/frr.conf
[OK]

staticルートの設定を行い、その設定の保存ができています。

<strong>失敗</strong>
Router1(config)# ip route 192.168.40.0 255.255.255.0
% Command incomplete: ip route 192.168.40.0 255.255.255.0

ネクストホップを指定しておらず、コマンドが完全ではありません。
→　打ち込んだコマンドが正しいか確認しましょう。
 `,
  },
 {
    command: 'show running-config',
    label: 'show running-config',
    type: ['situation','survey'],
    description:`
<strong>＜使い方＞</strong>
show running-config （show run）

<strong>＜何ができるか＞</strong>
・ルータで使用するコマンド。
・ルータの設定を表示。

<strong>＜結果＞</strong>
<strong>成功</strong>
Router1# show running-config
Building configuration...

Current configuration:
!
frr version 8.4_git
frr defaults traditional
hostname Router1
domainname localdomain
no ipv6 forwarding
!
ip route 192.168.20.0/24 192.168.12.20
ip route 192.168.30.0/24 192.168.13.20
!
end

ルータの設定内容が確認できています。
　192.168.20.0　　　　　宛先ネットワーク　
　255.255.255.0（/24）　サブネットマスク　
　192.168.12.20　　　　 ネクストホップ　
192.168.20.0/24宛ての通信は、192.168.12.20に転送してくださいとなっている。　
  `,
 }
];
