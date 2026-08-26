#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""子集化手写字体：收集站点实际用到的汉字，生成 WOFF2。

用法（在项目根目录下运行）:
    python3 tools/subset-fonts.py          # 字符集未变化时自动跳过
    python3 tools/subset-fonts.py --force  # 强制重新生成

注意:
    - 新增/修改任何含中文的 HTML 或 JS 文案后都必须运行一次，
      否则新汉字不在子集内，会显示成系统字体。
    - 完整字体保留在 fonts/chinese-handwriting.ttf（3.5MB）与
      fonts/english-handwriting.ttf，本脚本只更新 woff2 产物。
"""
import argparse
import glob
import hashlib
import os
import re

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

EXTRA = set('，。！？：；、（）「」『』《》""\'\'·—…×・～￥％°')
STAMP = 'fonts/.subset-stamp'


def collect_chars():
    """收集所有 HTML/JS 中的汉字 + 常用标点 + ASCII 可见字符。"""
    texts = []
    for pattern in ('*.html', 'common/*.html', '*.js'):
        for f in glob.glob(pattern):
            try:
                texts.append(open(f, encoding='utf-8').read())
            except Exception:
                pass
    all_text = '\n'.join(texts)
    chars = set(re.findall(r'[\u4e00-\u9fff]', all_text))
    chars |= EXTRA
    chars |= set(chr(c) for c in range(0x20, 0x7F))
    return ''.join(sorted(chars))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true', help='强制重新生成')
    args = ap.parse_args()

    chars = collect_chars()
    digest = hashlib.md5(chars.encode('utf-8')).hexdigest()[:12]
    if not args.force and os.path.exists(STAMP):
        if open(STAMP).read().strip() == digest:
            print('字符集未变化，跳过生成（--force 可强制重跑）')
            return

    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.recalc_bounds = True

    font = subset.load_font('fonts/chinese-handwriting.ttf', opts)
    sub = subset.Subsetter()
    sub.populate(text=chars)
    sub.subset(font)
    font.flavor = 'woff2'
    font.save('fonts/chinese-handwriting.woff2')

    font2 = TTFont('fonts/english-handwriting.ttf')
    font2.flavor = 'woff2'
    font2.save('fonts/english-handwriting.woff2')

    open(STAMP, 'w').write(digest)
    han = len(set(re.findall(r'[\u4e00-\u9fff]', chars)))
    print('已重新生成 woff2（汉字 %d 个，总字符 %d 个）' % (han, len(chars)))


if __name__ == '__main__':
    main()
