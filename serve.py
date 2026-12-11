#!/usr/bin/env python3
"""Локальный сервер для разработки: статика из текущей папки без кэша.

Обычный `python3 -m http.server` не шлёт Cache-Control, и браузер держит
старые ES-модули: правка в js/ не видна до жёсткого обновления страницы.
В продакшене статику отдаёт nginx (conf.d/), этот файл туда не попадает.
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    with ThreadingHTTPServer(("", port), NoCacheHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
