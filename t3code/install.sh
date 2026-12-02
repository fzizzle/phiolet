#!/bin/sh
# Copies the five Phiolet themes into T3 Code's theme folder.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DIR="$HOME/.t3/userdata/themes"
mkdir -p "$DIR"
cp "$SRC"/phiolet*.json "$DIR/"
echo "Installed in $DIR:"
ls "$DIR" | grep phiolet
