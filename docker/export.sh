#!/usr/bin/env bash
# Builds the image for ARM and Intel/AMD and publishes tarballs + source zip to portal/downloads (served at /download).
set -euo pipefail
cd "$(dirname "$0")/.."
out=portal/downloads
mkdir -p "$out"
platforms="${PLATFORMS:-arm64 amd64}"
for arch in $platforms; do
  echo "==> building linux/$arch"
  docker build --platform "linux/$arch" -t "java-quest-portal:$arch" .
  docker tag "java-quest-portal:$arch" java-quest-portal:latest
  echo "==> saving java-quest-portal-$arch.tar.gz"
  docker save --platform "linux/$arch" java-quest-portal:latest | gzip -1 > "$out/java-quest-portal-$arch.tar.gz"
  (cd "$out" && shasum -a 256 "java-quest-portal-$arch.tar.gz" > "java-quest-portal-$arch.tar.gz.sha256")
done
host_arch=$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/')
docker tag "java-quest-portal:$host_arch" java-quest-portal:latest 2>/dev/null || true
echo "==> source zip (last commit)"
git -C "$(git rev-parse --show-toplevel)" archive --format=zip --prefix=java-quest/ -o "$PWD/$out/java-quest-source.zip" HEAD:java-workshop
(cd "$out" && shasum -a 256 java-quest-source.zip > java-quest-source.zip.sha256)
ls -lh "$out"
