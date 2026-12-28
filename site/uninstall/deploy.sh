#!/bin/sh
# Put the uninstall page on the server: sh site/uninstall/deploy.sh <ssh host>
# The address is written in one place, PAGE in src/background/uninstall.ts. To change it: point the new name at the
# server, edit PAGE, run this. The certificate of the old name stays until `certbot delete --cert-name <old name>`.
set -eu
here=$(dirname "$0")
host=$(sed -n "s#^const PAGE = 'https://\([a-z0-9.-]*\)/';#\1#p" "$here/../../src/background/uninstall.ts")
test -n "$host"
scp -q "$here/index.html" "$1:/tmp/uninstall.html"
sed "s/UNINSTALL_HOST/$host/g" "$here/nginx.conf" | ssh "$1" 'cat > /tmp/uninstall.conf'
ssh "$1" "HOST=$host sh -s" <<'REMOTE'
set -eu
site=/etc/nginx/sites-available/uninstall
sudo certbot certonly --nginx --keep-until-expiring -n -d "$HOST"
sudo install -d /var/www/uninstall /var/log/uninstall
sudo install -m 644 /tmp/uninstall.html /var/www/uninstall/index.html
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
rm /tmp/uninstall.html /tmp/uninstall.conf
REMOTE
sleep 2 # the old workers finish first
# An answer without a text, from no extension: the daily report does not count it.
curl -fsS -o /dev/null "https://$host/answer?e=unknown&v=unknown&l=en&w=other&t="
echo "live at https://$host/"
