#!/usr/bin/env bash
set -eu
trial=$1
shift
binary=$(readlink -f "$(command -v codex)")
if [[ "$binary" == */@openai/codex/bin/codex.js ]]; then
  package=$(dirname "$(dirname "$binary")")
  binary=$(find "$package/node_modules/@openai" -type f -path '*/bin/codex' -print -quit)
fi
test -x "$binary"
mkdir -p "$trial/channel/response"
exec bwrap --die-with-parent --unshare-pid --unshare-ipc --unshare-uts --new-session \
 --ro-bind /usr /usr --ro-bind /bin /bin --ro-bind-try /lib /lib --ro-bind-try /lib64 /lib64 \
 --ro-bind-try /nix/store /nix/store --ro-bind-try /run/current-system/sw /run/current-system/sw \
 --ro-bind /etc/resolv.conf /etc/resolv.conf --ro-bind-try /etc/hosts /etc/hosts \
 --ro-bind-try /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt \
 --dev /dev --proc /proc --tmpfs /tmp --tmpfs /home --dir /home/runner \
 --ro-bind "$(command -v bwrap)" /tools/bwrap --ro-bind "$binary" /tools/codex --ro-bind "$trial/skills" /home/runner/.agents/skills \
 --bind "$trial/project" /project --bind "$trial/channel" /tmp/check \
 --ro-bind "$trial/response" /tmp/check/response \
 --setenv HOME /home/runner --setenv SHELL /bin/sh \
 --setenv PATH /tools:/run/current-system/sw/bin:/usr/bin:/bin \
 --chdir /project -- "$@"
