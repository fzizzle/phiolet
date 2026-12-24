#!/bin/sh
# Copies the seven Phiolet themes into the theme folder of T3 Code's server.
# https://github.com/fzizzle/phiolet (MIT)
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DIR="${T3CODE_HOME:-$HOME/.t3}/userdata/themes"
mkdir -p "$DIR"
cp "$SRC"/phiolet*.json "$DIR/"
echo "Installed in $DIR:"
ls "$DIR" | grep phiolet
