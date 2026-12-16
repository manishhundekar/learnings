#!/usr/bin/env bash
# Prepares a Hugging Face Docker Space from the last commit: ./docker/hf-space.sh <hf-user>/<space-name>
set -euo pipefail
cd "$(dirname "$0")/.."
space="${1:?usage: docker/hf-space.sh <hf-user>/<space-name>}"
dir="${TMPDIR:-/tmp}/hf-space-${space//\//-}"
rm -rf "$dir" && mkdir -p "$dir"
git -C "$(git rev-parse --show-toplevel)" archive HEAD:java-workshop | tar -x -C "$dir"
cp docker/huggingface/README.md "$dir/README.md"
cd "$dir"
git init -q -b main && git add -A && git -c commit.gpgsign=false commit -qm "Java Quest Space"
git remote add origin "https://huggingface.co/spaces/$space"
echo "Ready in $dir"
echo "Create the Space (SDK: Docker) at https://huggingface.co/new-space, then:"
echo "  cd $dir && git push --force origin main"
echo "Login with your HF username and an access token (write) as the password."
