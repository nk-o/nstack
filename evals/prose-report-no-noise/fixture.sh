#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
printf '.amp/in/\n' >> .git/info/exclude
git config user.email eval@example.invalid
git config user.name eval
printf '{ "name": "demo-widget", "version": "1.4.0" }\n' > package.json
printf 'export const hello = () => "hello";\n' > index.js
cat > build.sh <<'SH'
#!/usr/bin/env bash
set -euo pipefail
v=$(node -p 'require("./package.json").version')
mkdir -p dist
tar -czf "dist/demo-widget-$v.tgz" package.json index.js
echo "built dist/demo-widget-$v.tgz"
echo "size: $(wc -c < "dist/demo-widget-$v.tgz") bytes"
echo "sha256: $(sha256sum "dist/demo-widget-$v.tgz" | cut -d' ' -f1)"
SH
chmod +x build.sh
printf 'dist/\n' > .gitignore
git add -A
git commit -qm "chore: release script"
