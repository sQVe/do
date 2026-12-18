#!/usr/bin/env bash
set -eu
trial=$1
tool=$2
mount=$3
shift 3
binary=${SAKTO_BINARY:-$(readlink -f "$(command -v "$tool")")}
unset SAKTO_BINARY
test -x "$binary"
mkdir -p "$trial/channel/response"
extra=()
if [[ -n "${SAKTO_OFFLINE:-}" ]]; then
  extra+=(--unshare-net)
  unset SAKTO_OFFLINE
fi
if [[ -n "${SAKTO_PROFILE:-}" ]]; then
  [[ "$SAKTO_PROFILE" == /* && -d "$SAKTO_PROFILE" ]]
  [[ "$(realpath "$SAKTO_PROFILE")" == */"$SAKTO_SUFFIX" ]]
  extra+=(--ro-bind "$SAKTO_PROFILE" "/home/runner/$SAKTO_TARGET")
  unset SAKTO_PROFILE SAKTO_TARGET SAKTO_SUFFIX
fi
exec bwrap --die-with-parent --unshare-pid --unshare-ipc --unshare-uts --new-session \
 --ro-bind /usr /usr --ro-bind /bin /bin --ro-bind-try /lib /lib --ro-bind-try /lib64 /lib64 \
 --ro-bind-try /nix/store /nix/store --ro-bind-try /run/current-system/sw /run/current-system/sw \
 --ro-bind /etc/resolv.conf /etc/resolv.conf --ro-bind-try /etc/hosts /etc/hosts \
 --ro-bind-try /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt \
 --dev /dev --proc /proc --tmpfs /tmp --tmpfs /home --dir /home/runner \
 --ro-bind "$(command -v bwrap)" /tools/bwrap --ro-bind "$binary" "/tools/$tool" \
 --ro-bind "$trial/skills" "/home/runner/$mount" "${extra[@]}" \
 --bind "$trial/project" /project --bind "$trial/channel" /tmp/check \
 --ro-bind "$trial/response" /tmp/check/response \
 --setenv HOME /home/runner --setenv SHELL /bin/sh \
 --setenv PATH /tools:/run/current-system/sw/bin:/usr/bin:/bin \
 --chdir /project -- "$@"
