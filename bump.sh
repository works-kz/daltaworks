#!/bin/sh
# Ставит версию на style.css и main.js, чтобы браузеры не показывали старые стили. Запускать перед коммитом.
cd "$(dirname "$0")" || exit 1
v=$(cat style.css main.js | cksum | cut -d' ' -f1)
sed -i -E "s#(style\.css|main\.js)(\?v=[0-9]+)?\"#\1?v=$v\"#" index.html en/index.html
