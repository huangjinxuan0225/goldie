# Goldie · 个人网站

一个白底黑字极简风格的单页个人介绍网站，包含：首页巨型 Goldie 文字 + 插画贴纸、关于我、作品集、经历时间线、联系方式。

## 文件结构

```
portfolio/
├── index.html   # 网站主页面（内容都在这里改）
├── style.css    # 样式（极简风格）
├── script.js    # 交互脚本（全屏菜单、贴纸、入场动画）
├── images/      # 首页 5 张黑白漫画插画
│   ├── sticker-1.png ~ sticker-5.png
│   └── README.txt
└── README.md    # 使用说明
```

## 如何预览

直接用浏览器打开 `index.html` 即可，无需安装任何依赖。

或用本地服务器（推荐，刷新即时生效）：

```bash
cd Projects/portfolio
python3 -m http.server 8000
# 浏览器访问 http://localhost:8000
```

## 如何修改内容

所有内容都在 `index.html` 中，用任意文本编辑器打开后替换即可：

- **首页巨型文字**：搜索 `hero__title`，把 `GOLDIE` 换成你的名字（当前全大写 900 字重）
- **首页插画**：把 `images/` 里 `sticker-1.png ~ sticker-5.png` 替换成你自己的透明 PNG 黑白漫画插画（保持同名即可）
  - 5 张贴纸当前按 Orbit 环形排列：顶部居中、右上、右下、左下、左上，环绕 GOLDIE 文字
  - 位置/旋转角度可在 `style.css` 中修改 `.sticker--1` ~ `.sticker--5` 的 `top/left/right/bottom/transform`
- **Orbit 交互**：整个 orbit 容器跟随鼠标轻微视差移动，单个贴纸悬停浮起放大
- **个人简介**：`关于我` 板块的 `<p>` 文字
- **作品**：`我的作品` 板块中每个 `.work` 区块，替换作品名、年份、简介
  - 如果作品多了，复制一份 `.work` 区块再粘贴即可
  - 给作品链接填上真实地址：把 `<a href="#">` 中的 `#` 换成链接
- **经历时间线**：`我的经历` 板块，复制 `.tl-item` 区块可添加节点
- **联系方式**：邮箱已在页面中填好，如需更换搜索 `huangjinxuan0225@outlook.com`

## 如何上线（免费托管到 GitHub Pages）

1. 在 GitHub 新建一个仓库（例如 `goldie-portfolio`）
2. 把 `portfolio` 文件夹里的文件上传到仓库
3. 在仓库 `Settings → Pages` 中，把 `Source` 选为 `main` 分支的根目录
4. 保存后几分钟内，访问 `https://你的用户名.github.io/goldie-portfolio/` 即可

之后每次更新文件推送到 GitHub，网站会自动更新。
