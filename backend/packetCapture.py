from scapy.all import AsyncSniffer, get_if_list

from anomaly import detector
from packetParser import parse_packet
from stats import update_stats

_capture_status = {
    "interface": "default interface",
    "running": False,
    "error": None,
    "started_at": None,
}
_sniffer = None


def get_interfaces():
    try:
        interfaces = [name for name in get_if_list() if name]
    except Exception:
        interfaces = []
    return interfaces


def get_capture_status():
    return dict(_capture_status)


def reset_capture_status(interface=None):
    _capture_status.update(
        interface=interface or "default interface",
        running=False,
        error=None,
        started_at=None,
    )


def stop_capture():
    global _sniffer
    if _sniffer is not None:
        try:
            _sniffer.stop()
        except Exception:
            pass
        _sniffer = None
    _capture_status.update(running=False, error=None)


def process_packet(packet):
    try:
        parsed = parse_packet(packet)
    except Exception as exc:  # never let one bad packet kill the sniffer
        print(f"[capture] failed to parse packet: {exc}")
        return

    update_stats(parsed)
    detector.record(parsed)


def start_capture(interface=None, bpf_filter=None):
    global _sniffer

    import time

    selected_interface = interface or "default interface"
    stop_capture()
    _capture_status.update(
        interface=selected_interface,
        running=True,
        error=None,
        started_at=time.time(),
    )
    print(f"NetSight AI capturing on {selected_interface}...")
    try:
        _sniffer = AsyncSniffer(
            iface=interface,
            filter=bpf_filter,
            prn=process_packet,
            store=False,
        )
        _sniffer.start()
    except PermissionError:
        _capture_status.update(running=False, error="Permission denied")
        print(
            "[capture] Permission denied. Run as Administrator (Windows) "
            "or with sudo (Linux/macOS)."
        )
    except Exception as exc:
        _capture_status.update(running=False, error=str(exc))
        print(
            f"[capture] Capture failed: {exc}\n"
            "On Windows, make sure Npcap is installed: https://npcap.com"
        )
