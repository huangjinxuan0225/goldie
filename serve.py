#!/usr/bin/env python3
# ============================================================
# serve.py —— 本地静态服务器（支持 Range 请求）
# 用途：
#   1. 常规静态文件服务（HTML/CSS/JS/图片/字体）
#   2. 支持 HTTP Range 请求（返回 206 Partial Content）。
#      这是背景音乐跨页续播（audio.currentTime = 保存进度）
#      的必要条件——若服务器不响应 Range，浏览器 seek 会
#      静默失败，音乐总是从头播放。
#   3. 捕获 BrokenPipe，避免播放器 seek 取消旧请求时日志刷屏。
#
# 用法：
#   python3 serve.py [端口]        # 默认 8899
# ============================================================
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class RangeHTTPRequestHandler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def send_head(self):
        path = self.translate_path(self.path)
        # 目录/索引交给父类处理
        if os.path.isdir(path):
            return super().send_head()
        try:
            f = open(path, 'rb')
        except OSError:
            return super().send_head()
        try:
            fs = os.fstat(f.fileno())
            length = fs.st_size
            ctype = self.guess_type(path)

            range_header = self.headers.get('Range')
            if range_header:
                m = re.match(r'bytes=(\d*)-(\d*)', range_header)
                if m:
                    start = int(m.group(1) or 0)
                    end = int(m.group(2) or (length - 1))
                    end = min(end, length - 1)
                    if start > end or start >= length:
                        f.close()
                        self.send_error(416, 'Requested Range Not Satisfiable')
                        return None
                    self.send_response(206)
                    self.send_header('Accept-Ranges', 'bytes')
                    self.send_header('Content-type', ctype)
                    self.send_header('Content-Range',
                                     'bytes %d-%d/%d' % (start, end, length))
                    self.send_header('Content-Length', str(end - start + 1))
                    self.send_header('Last-Modified',
                                     self.date_time_string(fs.st_mtime))
                    self.end_headers()
                    f.seek(start)
                    return f

            self.send_response(200)
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Content-type', ctype)
            self.send_header('Content-Length', str(length))
            self.send_header('Last-Modified',
                             self.date_time_string(fs.st_mtime))
            self.end_headers()
            return f
        except Exception:
            f.close()
            return super().send_head()

    def copyfile(self, source, outputfile):
        # 播放器 seek 会取消旧的传输，忽略连接中断，避免日志刷屏/线程报错
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, fmt, *args):
        # 保留访问日志，但忽略音频文件被 seek 取消时的刷屏噪音
        if self.path.startswith('/audio/'):
            return
        super().log_message(fmt, *args)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8899
    handler = RangeHTTPRequestHandler
    httpd = ThreadingHTTPServer(('0.0.0.0', port), handler)
    print('Serving on http://localhost:%d  (Range supported)' % port)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
