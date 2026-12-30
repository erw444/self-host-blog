#!/usr/bin/env bash
# Copies the blog data to a USB stick. Posts, tags, series and images all live
# in the database, so one dump file holds the whole blog.
#
# Usage: scripts/backup-to-usb.sh <usb-mount-point>
#
# Set CONTAINER_ENGINE=docker to use Docker instead of Podman.
set -euo pipefail

engine="${CONTAINER_ENGINE:-podman}"
container=website-db

die() {
  echo "Error: $*" >&2
  exit 1
}

[[ $# -eq 1 ]] || die "usage: $0 <usb-mount-point>"
usb="$1"

# Without this check, a missing stick would silently put the backup on the SD card.
mountpoint -q "$usb" || die "'$usb' is not a mounted drive. Is the USB stick plugged in and mounted?"

running=$("$engine" inspect --format '{{.State.Running}}' "$container") ||
  die "cannot inspect '$container'. Has the blog been started, and can $(id -un) run $engine?"
[[ $running == true ]] || die "the '$container' container is not running."

dir="${usb%/}/blog-backups"
mkdir -p "$dir"
file="$dir/blog-$(date +%Y%m%d-%H%M%S).dump"
partial="$file.partial"
trap 'rm -f "$partial"' EXIT

"$engine" exec "$container" pg_dump --username=website --dbname=blogdb --format=custom >"$partial"
# Read the whole archive back, so that an incomplete one is never kept.
"$engine" exec -i "$container" pg_restore --file=/dev/null <"$partial"
mv "$partial" "$file"
sync

echo "Blog backed up to $file ($(du -h "$file" | cut -f1))"
