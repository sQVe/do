#!/usr/bin/env bash
set -eu
binary=$(readlink -f "$(command -v "codex")")
if [[ "$binary" == */@openai/codex/bin/codex.js ]]; then
  package=$(dirname "$(dirname "$binary")")
  binary=$(find "$package/node_modules/@openai" -type f -path '*/bin/codex' -print -quit)
fi
export SAKTO_BINARY="$binary"
exec bash "$(dirname "$0")/sandbox.sh" "$@"
