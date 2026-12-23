#!/usr/bin/env bash
# สร้างโฟลเดอร์พร้อมขึ้นเว็บ โดยใส่ Firebase web key จาก environment variable
# ใช้: FIREBASE_WEB_API_KEY=... ./make-deploy.sh <โฟลเดอร์ปลายทาง>
set -euo pipefail
: "${FIREBASE_WEB_API_KEY:?ต้องตั้งค่า FIREBASE_WEB_API_KEY ก่อน}"
out="${1:?ระบุโฟลเดอร์ปลายทาง}"
src="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$out"
case "$(cd "$out" && pwd -P)/" in "$(cd "$src" && pwd -P)"/*) echo "โฟลเดอร์ปลายทางต้องอยู่นอก $src" >&2; exit 1;; esac
cp -R "$src"/. "$out"/
rm -f "$out/make-deploy.sh"
find "$out" -name '*.html' -exec sed -i "s/__FIREBASE_WEB_API_KEY__/${FIREBASE_WEB_API_KEY}/g" {} +
echo "พร้อมแล้ว: $out"
