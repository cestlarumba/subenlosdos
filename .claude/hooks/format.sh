#!/usr/bin/env bash
# PostToolUse hook: format + lint the file Claude just edited.
# No-op until the app is scaffolded (prettier/eslint installed).
set -u
file=$(node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{console.log(JSON.parse(d).tool_input?.file_path??"")}catch{console.log("")}})')
[ -z "$file" ] || [ ! -f "$file" ] && exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
bin="$root/node_modules/.bin"
case "$file" in
  *.ts|*.tsx|*.js|*.jsx|*.json|*.css|*.md|*.html)
    [ -x "$bin/prettier" ] && "$bin/prettier" --write --log-level warn "$file" ;;
esac
case "$file" in
  *.ts|*.tsx|*.js|*.jsx)
    if [ -x "$bin/eslint" ]; then
      out=$("$bin/eslint" --fix "$file" 2>&1); code=$?
      # 1 = real lint errors → block so Claude fixes them. Anything else (missing config, crash) → warn only.
      if [ $code -eq 1 ]; then echo "$out" >&2; exit 2
      elif [ $code -ne 0 ]; then echo "eslint skipped (exit $code): $out" >&2; fi
    fi ;;
esac
exit 0
