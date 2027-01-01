#!/usr/bin/env bash
# Generated from the Atlify release catalog. No sudo, startup jobs or profile edits.
set -eu
umask 077
fail() { printf '%s\n' "$*" >&2; exit 1; }

cleanup() {
  if [ -n "$mount" ]; then hdiutil detach "$mount" -quiet || return; fi
  if [ -n "$temp" ]; then rm -f -- "$temp"; fi
  if [ -n "$stage" ]; then rmdir "$stage" 2>/dev/null || true; fi
  if [ -n "$scratch" ] && [ -d "$scratch" ]; then rm -rf -- "$scratch"; fi
}

executable() {
  exe=$1
  if [ "$exe" = tavle ] && [ ! -x "$src/tavle" ]; then exe=atlify-board; fi
  if [ -n "$mount" ] && [ "$app" != tavle ]; then exe=$name; fi
}

main() {
  app='@APP@'
  name='@NAME@'
  version='@VERSION@'
  case "$(uname -s):$(uname -m)" in
@PLATFORMS@
    *) fail "No $name binary for this platform. See https://www.atlify.com/$app" ;;
  esac
  bin="$HOME/.local/bin"
  commands="$app"
  if [ "$app" = tavle ]; then commands="tavle tavle-ui tavle-daemon"; fi
  for cmd in $commands; do
    dest="$bin/$cmd"
    if [ -e "$dest" ] || [ -L "$dest" ]; then
      fail "$dest already exists. Move it aside first or use the app's updater."
    fi
  done

  scratch="$(mktemp -d)"
  stage='' mount='' temp=''
  trap cleanup EXIT
  trap 'exit 1' HUP INT TERM
  asset="$app-$version-$platform"
  printf 'Downloading %s %s\n' "$name" "$version"
  curl --proto '=https' --proto-redir '=https' -fsSL \
    "https://github.com/atlifylabs/$app/releases/download/v$version/$asset" -o "$scratch/archive"
  if command -v sha256sum >/dev/null; then
    sum=$(sha256sum "$scratch/archive")
  else
    sum=$(shasum -a 256 "$scratch/archive")
  fi
  [ "${sum%% *}" = "$expected" ] || fail "SHA-256 mismatch. Nothing installed."

  case "$platform" in
    *.dmg)
      destination="$HOME/Applications/$name.app"
      if [ -e "$destination" ] || [ -L "$destination" ]; then fail "$destination already exists."; fi
      mkdir -p "$HOME/Applications" "$scratch/disk"
      hdiutil attach -readonly -nobrowse -quiet -mountpoint "$scratch/disk" "$scratch/archive"
      mount="$scratch/disk"
      src="$mount/$name.app/Contents/MacOS"
      ;;
    *)
      tar -xzf "$scratch/archive" -C "$scratch"
      src="$scratch/${asset%.tar.gz}"
      ;;
  esac
  for cmd in $commands; do
    executable "$cmd"
    [ -f "$src/$exe" ] && [ -x "$src/$exe" ] || fail "Missing executable: $exe"
  done
  mkdir -p "$bin"
  if [ -n "$mount" ]; then
    stage=$(mktemp -d "$HOME/Applications/.atlify.XXXXXXXX")
    ditto "$mount/$name.app" "$stage/$name.app"
    mv -n "$stage/$name.app" "$destination"
    [ ! -e "$stage/$name.app" ] || fail "Could not install $destination"
    src="$destination/Contents/MacOS"
  fi
  for cmd in $commands; do
    executable "$cmd"
    if [ -n "$mount" ]; then
      ln -s "$src/$exe" "$bin/$cmd"
    else
      temp="$(mktemp "$bin/.atlify.XXXXXXXX")"
      install -m 755 "$src/$exe" "$temp"
      ln "$temp" "$bin/$cmd"
      rm -f -- "$temp"
      temp=''
    fi
  done
  printf 'Installed %s %s in %s\n' "$name" "$version" "$bin"
  case "$app" in
    tavle) printf 'Open the board with %s/tavle-ui\n' "$bin" ;;
    heim) printf 'Configure a node with %s/heim start --help\n' "$bin" ;;
    *) printf 'Launch with %s/%s\n' "$bin" "$app" ;;
  esac
}

# A partial download must not begin installation.
main "$@"
