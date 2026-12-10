#!/usr/bin/env python3
# Ejecuta SQL contra el proyecto de DEMOSTRACIÓN (nunca producción). Uso: python3 scripts/demo-sql.py archivo.sql | -e "select 1"
import json, os, sys, urllib.request
DEMO = 'pvfbzlgurpuknnmixabx'
PROD = 'jcuonaxmworztegolvyf'
assert DEMO != PROD
tok = os.environ['SUPABASE_ACCESS_TOKEN']
sql = sys.argv[2] if sys.argv[1] == '-e' else open(sys.argv[1], encoding='utf-8').read()
req = urllib.request.Request(f'https://api.supabase.com/v1/projects/{DEMO}/database/query',
    data=json.dumps({'query': sql}).encode(), headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json', 'User-Agent': 'curl/8'})
try:
    r = urllib.request.urlopen(req, timeout=120); print(r.read().decode()[:3000])
except urllib.error.HTTPError as e:
    print('HTTP', e.code, e.read().decode()[:1500]); sys.exit(1)
