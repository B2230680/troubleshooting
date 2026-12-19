import asyncio
import queue
import threading
from pathlib import Path

import docker
from docker.errors import DockerException, NotFound
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import random
import subprocess

import json
from pathlib import Path
from threading import Lock

FAULTS = ("default-route", "static-route", "server-down", "interface-down")

app = FastAPI(title="Network Troubleshooting Lab")
app.mount("/static", StaticFiles(directory="static"), name="static")

LAB_CONTAINERS = {"client1", "client2", "router1", "router2", "router3", "dns", "web"}
LAB_ROUTERS = {"router1" , "router2" , "router3"}
#READ_ONLY_PREFIXES = ("ip ", "ping ", "traceroute", "tracepath", "dig ", "nslookup", "curl ", "cat ", "hostname", "vtysh", "ss ", "netstat", "tcpdump")
#MUTATING_PREFIXES = ("ip route ", "ip link ", "vtysh ")

# 進捗保存用JSONファイル
PROGRESS_FILE = Path("/app/progress.json")

# ファイル操作の競合を防ぐ
progress_lock = Lock()

# 初期状態
INITIAL_PROGRESS = {
    "situation": True,
    "survey": False,
    "fix": False,
    "check": False
}

current_fault = {
    "fault": None,
    "ran_num": None
}

situation_ping_executed = False
check_ping_executed = False


class CommandRequest(BaseModel):
    target: str = Field(pattern="^(client1|client2|router1|router2|router3|dns|web)$")
    command: str = Field(min_length=1, max_length=500)


def client():
    try:
        return docker.from_env()
    except DockerException as exc:
        raise HTTPException(503, f"Docker に接続できません: {exc}") from exc


def run(target: str, command: str) -> dict:
    global situation_ping_executed

    if target not in LAB_CONTAINERS:
        raise HTTPException(400, "対象コンテナが不正です")
    
    command = command.strip()
    #if not command.startswith(READ_ONLY_PREFIXES + MUTATING_PREFIXES):
        #raise HTTPException(400, "この演習では ip / ping / traceroute / dig / curl / vtysh などのネットワーク診断コマンドを使用してください")
    
    try:
        result = client().containers.get(target).exec_run(["/bin/sh", "-lc", command], demux=True)
    except NotFound as exc:
        raise HTTPException(409, f"{target} が起動していません。先に docker compose up -d --build を実行してください。") from exc

    stdout, stderr = result.output or (b"", b"")
    output = (stdout or b"").decode("utf-8", "replace") + (stderr or b"").decode("utf-8", "replace")
    return {"exit_code": result.exit_code, "output": output or "(出力はありません)"}


def inject_known_fault(fault: str) -> dict:
    ran_num = random.randint(0,1)
    current_fault["fault"] = fault
    current_fault["ran_num"] = ran_num

    if fault == "default-route":
        if ran_num == 0:
        #print(subprocess.run([str(Path(f"../faults/default_route/inject.sh"))], check=True))
          return run("client1", "ip route del default -c 'ip route add default via 192.168.20.1'")
        else:
          return run("web", "ip route del default")
        #script_path = "./faults/default_route/inject.sh"
        #return subprocess.run([script_path], check=True)

    if fault == "static-route":
        if ran_num == 0:
          return run("router1", "vtysh -c 'configure terminal' -c 'no ip route 192.168.20.0/24 192.168.12.20' -c 'ip route 192.168.20.0/24 192.168.12.200'")
          #return run("router3", "vtysh -c 'configure terminal' -c 'no ip route 192.168.20.0/24 192.168.13.10' -c 'ip route 192.168.20.0/24 192.168.13.100'")
        else:
          return run("router1", "vtysh -c 'configure terminal' -c 'no ip route 192.168.30.0/24 192.168.13.20'")
          #return run("router2", "vtysh -c 'configure terminal' -c 'no ip route 192.168.30.0/24 192.168.12.10'")

    if fault == "server-down":
        current_fault["ran_num"] = 0
        return run("web", "nginx -s stop")

    if fault == "interface-down":
        if ran_num == 0:
          return run("router3", "vtysh -c 'configure terminal' -c 'interface eth0' -c 'shutdown'")
        else:
          return run("router2", "vtysh -c 'configure terminal' -c 'interface eth1' -c 'shutdown'")

    raise HTTPException(404, "不明な障害です")

def check_fix():
    fault = current_fault["fault"]
    ran_num = current_fault["ran_num"]

    if fault == "default-route":
        if ran_num == 0:
            target = "client1"
            expected = "default via 192.168.20.10 dev eth0"
            wrong = "default via 192.168.20.1 dev eth0"
        else:
            target = "web"
            expected = "default via 192.168.30.10 dev eth0"

        result  = run(
            target,
            "ip route show default"
        )

        if result["exit_code"] != 0:
            return False

        output = result["output"]

        if expected not in output:
            return False
        
        if wrong and wrong in output:
                    return False
        
        return True   

    if fault == "static-route":
        if ran_num == 0:
            target = "router1"
            expected = "ip route 192.168.20.0/24 192.168.12.20"
            wrong = "ip route 192.168.20.0/24 192.168.12.200"
            #target = "router3"
            #expected = "ip route 192.168.20.0/24 192.168.13.10"
            #wrong = "ip route 192.168.20.0/24 192.168.13.100"
        else:
            target = "router1"
            expected = "ip route 192.168.30.0/24 192.168.13.20"
            wrong = None
            #target = "router2"
            #expected = "ip route 192.168.30.0/24 192.168.12.10"
            #wrong = None

        result = run(
            target,
            "vtysh -c 'show running-config'"
        )

        if result["exit_code"] != 0:
            return False

        output = result["output"]

        if expected not in output:
            return False

        if wrong and wrong in output:
            return False

        return True

    if fault == "server-down":
        result = run(
            "client1",
            "curl -fsS --connect-timeout 2 http://example.test/"
        )

        #print("終了コード:", result["exit_code"])
        #print("取得内容:", repr(result["output"]))

        if result["exit_code"] != 0:
            return False

        output = result["output"]

        if "Network Troubleshooting Training" not in output:
            return False

        return True

    if fault == "interface-down":
        if ran_num == 0:
            target = "router3"
            expected = "eth0            up      default         192.168.13.20/24"
            wrong = "eth0            down    default         192.168.13.20/24"
        else:
            target = "router2"
            expected = "eth1            up      default         192.168.12.20/24"
            wrong = "eth1            down    default         192.168.12.20/24"

        result = run(
            target,
            "vtysh -c 'show interface brief'"
        )

        if result["exit_code"] != 0:
                    return False
        
        output = result["output"]
        
        if expected not in output:
            return False
                
        if wrong and wrong in output:
            return False
                
        return True
    
    return False


@app.get("/")
def index():
    return FileResponse(Path("static/index.html"))


@app.get("/api/status")
def status():
    result = {}
    docker_client = client()
    for name in sorted(LAB_CONTAINERS):
        try:
            container = docker_client.containers.get(name)
            result[name] = container.status
        except NotFound:
            result[name] = "not created"
    return result

@app.get("/api/progress")
def get_progress():
    with progress_lock:
        if not PROGRESS_FILE.exists():
            return INITIAL_PROGRESS.copy()

        try:
            with PROGRESS_FILE.open("r", encoding="utf-8") as f:
                return json.load(f)

        except (json.JSONDecodeError, OSError):
            return INITIAL_PROGRESS.copy()
        
@app.post("/api/progress")
def save_progress(progress: dict):
    # 保存する項目を限定する
    if set(progress.keys()) != set(INITIAL_PROGRESS.keys()):
        raise HTTPException(
            status_code=400,
            detail="進捗データが不正です"
        )

    if not all(type(value) is bool for value in progress.values()):
        raise HTTPException(
            status_code=400,
            detail="進捗データは真偽値で指定してください"
        )

    with progress_lock:
        with PROGRESS_FILE.open("w", encoding="utf-8") as f:
            json.dump(progress, f, ensure_ascii=False, indent=4)

    return {"message": "進捗を保存しました"}

@app.get("/api/check-situation")
def check_situation():
    return {
        "success": situation_ping_executed
    }

@app.get("/api/current-fault")
def get_current_fault():
    return current_fault

@app.post("/api/check-fix")
def api_check_fix():

    return {
        "success": check_fix()
    }

@app.get("/api/check-ping-success")
def check_ping_success():
    return {
        "success": check_ping_executed
    }

@app.post("/api/command")
def command(request: CommandRequest):
    return run(request.target, request.command)


@app.websocket("/api/terminal/{target}")
async def terminal(websocket: WebSocket, target: str):
    """Attach a browser session to an interactive /bin/sh, like docker exec -it."""
    if target not in LAB_CONTAINERS:
        await websocket.close(code=1008, reason="対象コンテナが不正です")
        return

    await websocket.accept()

    def check_terminal_command(data: bytes):
        global situation_ping_executed , check_ping_executed

        if target != "client1":
            return

        for byte in data:
            # Enterキー
            if byte in (10, 13):
                command = command_buffer.decode("utf-8", "replace").strip()
                command_buffer.clear()

                if not command:
                    continue

                import shlex

                try:
                    parts = shlex.split(command)

                    if parts and parts[0] == "ping":
                        situation_ping_executed = True
                        check_ping_executed = False
                        print("DEBUG: client1でpingを検出しました")

                except ValueError:
                    pass

            # Backspace
            elif byte in (8, 127):
                if command_buffer:
                    command_buffer.pop()

            # Ctrl+C
            elif byte == 3:
                command_buffer.clear()

            # Ctrl+U（入力行をクリア）
            elif byte == 21:
                command_buffer.clear()

            # 通常の文字
            elif byte >= 32:
                command_buffer.append(byte)

    try:
        container = client().containers.get(target)

        if target in LAB_ROUTERS:
            cmd_type = ["vtysh"]
        else:
            cmd_type = ["/bin/sh", "-i"]

        exec_id = container.client.api.exec_create(
            container.id,
            #cmd=["/bin/sh", "-i"],
            cmd=cmd_type,
            stdin=True,
            tty=True,
        )["Id"]

        docker_socket = container.client.api.exec_start(
            exec_id, 
            socket=True, 
            tty=True
        )

        # ソケットのタイムアウトを解除する
        if hasattr(docker_socket, "_sock"):
            docker_socket._sock.settimeout(None)

    except NotFound:
        await websocket.send_text(f"{target} が起動していません。\r\n")
        await websocket.close(code=1011)
        return
    except DockerException as exc:
        await websocket.send_text(f"Docker に接続できません: {exc}\r\n")
        await websocket.close(code=1011)
        return

    incoming: queue.Queue[bytes | None] = queue.Queue()
    outgoing: asyncio.Queue[bytes | None] = asyncio.Queue()
    # ターミナルで入力中のコマンドを保持
    command_buffer = bytearray()
    loop = asyncio.get_running_loop()
    stopped = threading.Event()

    def read_from_container() -> None:
        global check_ping_executed

        try:
            while not stopped.is_set():
                #try:
                #    data = docker_socket.read(4096)
                #
                #    if not data:
                #        print("DEBUG: Docker socket returned empty data")
                #        break
                #
                #    loop.call_soon_threadsafe(outgoing.put_nowait, data)
                #
                #except TimeoutError:
                #    #print("DEBUG: Docker socket recv timeout")
                #    continue
                data = docker_socket.read(4096)
                if not data:
                    print("DEBUG: Docker socket returned empty data")
                    break

                # client1のping応答を確認
                if target == "client1":
                    global_ping_output = data.decode("utf-8", "replace")

                    if "bytes from" in global_ping_output:
                        global check_ping_executed
                        check_ping_executed = True
                        print("DEBUG: client1でpingの正常応答を検出しました")
                
                loop.call_soon_threadsafe(outgoing.put_nowait, data)
        #except Exception as e:
        #    print(f"DEBUG: read_from_container error: {e!r}")
        #    pass
        except OSError as e:
            if not stopped.is_set():
                print(f"DEBUG: read_from_container error: {e!r}")
        finally:
            print("DEBUG: read_from_container stopped")
            loop.call_soon_threadsafe(outgoing.put_nowait, None)

    def write_to_container() -> None:
        try:
            while not stopped.is_set():
                data = incoming.get()
                if data is None:
                    break

               # print(f"DEBUG: 1. Received from browser -> {data}")

               # docker_socket.sendall(data)
                print(f"DEBUG: Received -> {data!r}")
                if hasattr(docker_socket, "_sock"):
                     docker_socket._sock.sendall(data)
                else:
                     docker_socket.write(data)

                print("DEBUG: Write completed")

               # print("DEBUG: 2. Write completed")
        #except OSError:
        #    print(f"DEBUG: Error in write_to_container: {e}")
        #    pass
        except Exception as e:
            print(f"DEBUG: write_to_container error: {e!r}")

        finally:
            print("DEBUG: write_to_container stopped")

    threading.Thread(target=read_from_container, daemon=True).start()
    threading.Thread(target=write_to_container, daemon=True).start()

    receive_task = asyncio.create_task(websocket.receive())
    output_task = asyncio.create_task(outgoing.get())
    try:
        while True:
            done, _ = await asyncio.wait((receive_task, output_task), return_when=asyncio.FIRST_COMPLETED)
            if output_task in done:
                data = output_task.result()
                if data is None:
                    print("DEBUG: Docker output ended")
                    break
                await websocket.send_bytes(data)
                output_task = asyncio.create_task(outgoing.get())
            if receive_task in done:
                message = receive_task.result()
                if message["type"] == "websocket.disconnect":
                    #print("DEBUG: Browser disconnected:", message)
                    print(
                        f"DEBUG: Browser disconnected. "
                        f"code={message.get('code')}, "
                        f"reason={message.get('reason')}"
                    )
                    break
                data = message.get("bytes")
                if data is None:
                    data = message.get("text", "").encode()

                # 入力されたコマンドを確認
                check_terminal_command(data)

                incoming.put(data)
                receive_task = asyncio.create_task(websocket.receive())

    except WebSocketDisconnect:
        pass
    finally:
        print("DEBUG: WebSocket cleanup started")
        stopped.set()
        incoming.put(None)
        receive_task.cancel()
        output_task.cancel()
        docker_socket.close()
        print("DEBUG: WebSocket cleanup completed")


@app.post("/api/connectivity-check")
def connectivity_check():
    print("test2")
    dns = run("client1", "dig +time=2 +tries=1 +short www.example.test @192.168.30.30")
    http = run("client1", "curl -fsS --connect-timeout 2 http://www.example.test/")
    dns_ok = "192.168.30.40" in dns["output"] and dns["exit_code"] == 0
    http_ok = "Network Troubleshooting Training" in http["output"] and http["exit_code"] == 0
    return {"passed": dns_ok and http_ok, "dns": dns, "http": http}


@app.post("/api/fault/{fault}/inject")
def inject_fault(fault: str):
    if fault == "random":
        selected = random.choice(FAULTS)
        result = inject_known_fault(selected)
        return {"output": result.get("output", "")}
    return {"fault": fault, **inject_known_fault(fault)}


#@app.post("/api/fault/{fault}/restore")
#def restore_fault(fault: str):
#    if fault == "default-route":
#        return run("client1", "ip route replace default via 192.168.20.10")
#    if fault == "static-route":
#        return run("router3", "vtysh -c 'configure terminal' -c 'no ip route 192.168.20.0/24 192.168.13.100' -c 'ip route 192.168.20.0/24 192.168.13.10'")
#    raise HTTPException(404, "不明な障害です")
