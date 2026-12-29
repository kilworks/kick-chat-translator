#!/bin/sh
# The uninstall page, in two halves that move apart:
#   sh site/uninstall/deploy.sh page               puts index.html, and nothing else, on the gh-pages branch of the Kick repository
#   sh site/uninstall/deploy.sh server <ssh host>  installs the answers server, one certificate per name in NAMES
# Page first when its texts change; server first when ANSWERS in index.html gets a new name.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
page=$(sed -n "s#^const PAGE = '\(https://[^']*/\)';#\1#p" "$here/../../src/background/uninstall.ts")
name=$(sed -n "s#^ *const ANSWERS = 'https://\([a-z0-9.-]*\)/answer';#\1#p" "$here/index.html")
test -n "$page" && test -n "$name"
# The first name the server had still answers.
NAMES="$name feedback.kicknosubviewer.duckdns.org"

case "${1:-}" in
page)
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  repo=https://github.com/kilworks/kick-chat-translator.git
  git clone -q --depth 1 --branch gh-pages "$repo" "$tmp/site" 2>/dev/null || {
    git init -q -b gh-pages "$tmp/site"
    git -C "$tmp/site" remote add origin "$repo"
  }
  mkdir -p "$tmp/site/uninstall"
  cp "$here/index.html" "$tmp/site/uninstall/index.html"
  : > "$tmp/site/.nojekyll" # served as is, no build
  git -C "$tmp/site" add .nojekyll uninstall/index.html
  git -C "$tmp/site" diff --cached --quiet || git -C "$tmp/site" commit -q -m "Publish the uninstall page"
  git -C "$tmp/site" push -q origin gh-pages
  echo "pushed, live within a few minutes at $page"
  ;;
server)
  conf="$here/nginx.conf"
  {
    sed '/^server/,$d' "$conf"
    for h in $NAMES; do sed -n '/^server/,$p' "$conf" | sed "s#UNINSTALL_HOST#$h#g; s#UNINSTALL_PAGE#$page#"; done
  } | ssh "$2" 'cat > /tmp/uninstall.conf'
  ssh "$2" "NAMES='$NAMES' sh -s" <<'REMOTE'
set -eu
site=/etc/nginx/sites-available/uninstall
for h in $NAMES; do sudo certbot certonly --nginx --keep-until-expiring -n -d "$h"; done
sudo install -d /var/log/uninstall
sudo rm -f /root/uninstall.nginx.before
if [ -e /etc/nginx/sites-enabled/uninstall ]; then sudo cp $site /root/uninstall.nginx.before; fi
sudo install -m 644 /tmp/uninstall.conf $site
sudo ln -sf $site /etc/nginx/sites-enabled/uninstall
# Deleted after about a year. By date only: turned by size, a flood would push the real answers out. copytruncate: nginx is not signalled.
printf '/var/log/uninstall/answers.jsonl {\n  monthly\n  rotate 11\n  maxage 365\n  missingok\n  ifempty\n  copytruncate\n}\n' | sudo tee /etc/logrotate.d/uninstall >/dev/null
if ! sudo nginx -t; then
  if sudo test -f /root/uninstall.nginx.before; then sudo cp /root/uninstall.nginx.before $site; else sudo rm /etc/nginx/sites-enabled/uninstall; fi
  sudo nginx -t
  exit 1
fi
sudo systemctl reload nginx
rm /tmp/uninstall.conf
REMOTE
  sleep 2 # the old workers finish first
  # An answer without a text, from no extension: the daily report does not count it.
  # Without the header the browser hides the status from the page, which then says the answer was not sent.
  origin=$(echo "$page" | cut -d/ -f1-3)
  for h in $NAMES; do
    curl -fsS -D - -o - "https://$h/answer?e=unknown&v=unknown&l=en&w=other&t=" | grep -aqi "^access-control-allow-origin: $origin" || { echo "$h does not answer the page" >&2; exit 1; }
    echo "answers at https://$h/"
  done
  ;;
*)
  echo "usage: deploy.sh page | server <ssh host>" >&2
  exit 2
  ;;
esac
