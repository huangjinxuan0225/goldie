# 项目规则

## 本地服务器必须使用 serve.py（必须遵守）

背景音乐跨页续播依赖 `audio.currentTime` 的 seek，而 seek 要求服务器支持 HTTP Range 请求
（返回 `206 Partial Content`）。**不能用 `python3 -m http.server` 启动**——Python 3.9/3.10 的
`SimpleHTTPRequestHandler` 不处理 Range 头，音频会静默从 0 播放，跨页切换音乐总是从头开始。

启动方式：

```bash
cd /Users/huangjinxuan/CodeBuddy/Projects/portfolio-latest
python3 serve.py 8899     # 支持 Range，端口可换
```

验证方式：`curl -s -H "Range: bytes=0-99" -D - -o /dev/null http://localhost:8899/audio/background.mp3`
应返回 `206 Partial Content`。

## 手写字体子集化（必须遵守）

手写字体是子集化产物（`fonts/chinese-handwriting.woff2`），只含站点当前用到的汉字。

**任何新增/修改含中文的 HTML 或 JS 文案后，必须运行：**

```bash
cd /Users/huangjinxuan/CodeBuddy/Projects/portfolio-latest && python3 tools/subset-fonts.py
```

否则新汉字会显示成系统普通字体。脚本在字符集未变化时自动跳过。完整字体源文件保留在 `fonts/chinese-handwriting.ttf`。
