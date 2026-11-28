#!/usr/bin/env python3
"""Local macOS Search Console reader. No credentials or tokens in logs."""
import argparse
import base64
import datetime as dt
import hashlib
import http.server
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent
SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'
API = 'https://www.googleapis.com/webmasters/v3'
TOKEN_URL = 'https://oauth2.googleapis.com/token'
AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'


class SafeError(Exception):
    pass


def credentials():
    files = list(ROOT.glob('client_secret*.json'))
    if len(files) != 1:
        raise SafeError('Un unique fichier client_secret*.json est attendu dans SEO.')
    data = json.loads(files[0].read_text()).get('installed', {})
    if not data.get('client_id') or not data.get('client_secret'):
        raise SafeError('Identifiants pour application de bureau requis.')
    files[0].chmod(0o600)
    return data


def keychain(operation, client, value=None):
    helper = ROOT / '.local' / 'keychain'
    if not helper.is_file():
        raise SafeError('Compiler le gestionnaire de Trousseau : voir SEO/README.md.')
    request = {'operation': operation, 'account': client['client_id']}
    if value is not None:
        request['value'] = json.dumps(value)
    process = subprocess.run([str(helper)], input=json.dumps(request),
                             capture_output=True, text=True)
    if process.returncode == 3 and operation == 'get':
        return None
    if process.returncode:
        raise SafeError('Accès au Trousseau refusé ou indisponible ; aucun secret affiché.')
    return json.loads(process.stdout) if operation == 'get' else None


def request_json(url, *, form=None, body=None, token=None):
    # No caller-controlled destinations: credentials are sent only to Google.
    if url != TOKEN_URL and not url.startswith(API + '/') and url != 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect':
        raise SafeError('Destination API refusée.')
    headers = {'Accept': 'application/json'}
    data = None
    if token:
        headers['Authorization'] = 'Bearer ' + token
    if form is not None:
        data = urllib.parse.urlencode(form).encode()
        headers['Content-Type'] = 'application/x-www-form-urlencoded'
    if body is not None:
        data = json.dumps(body).encode()
        headers['Content-Type'] = 'application/json'
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers), timeout=40) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        # Never print Google's full response: it might echo request credentials.
        reason = ''
        try:
            result = json.loads(error.read())
            details = result.get('error')
            if isinstance(details, str):
                reason = details if details in ('invalid_grant', 'invalid_client', 'access_denied') else ''
            elif isinstance(details, dict):
                codes = [d.get('reason', '') for d in details.get('errors', [])]
                codes += [d.get('reason', '') for d in details.get('details', []) if isinstance(d, dict)]
                reason = next((c for c in codes if c in ('SERVICE_DISABLED', 'accessNotConfigured', 'insufficientPermissions', 'forbidden')), '')
        except Exception:
            pass
        raise SafeError(f'Google a refusé la requête (HTTP {error.code}{", " + reason if reason else ""}).') from None
    except urllib.error.URLError:
        raise SafeError('Connexion à Google impossible ; vérifier le réseau.') from None


def pkce(verifier):
    return base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')


def callback_result(path, expected_state):
    url = urllib.parse.urlsplit(path)
    query = urllib.parse.parse_qs(url.query)
    if url.path != '/oauth/callback' or not secrets.compare_digest(query.get('state', [''])[0], expected_state):
        raise SafeError('Retour OAuth non valide.')
    if query.get('error'):
        raise SafeError('Autorisation Google refusée ou annulée.')
    code = query.get('code', [''])[0]
    if not code:
        raise SafeError('Code OAuth manquant.')
    return code


def connect(client):
    state, verifier = secrets.token_urlsafe(32), secrets.token_urlsafe(64)
    result = {}

    class Callback(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            try:
                result['code'] = callback_result(self.path, state)
                message = 'Autorisation reçue. Vous pouvez fermer cet onglet et revenir à Codex.'
                status = 200
            except SafeError:
                query = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
                if secrets.compare_digest(query.get('state', [''])[0], state) and query.get('error'):
                    result['denied'] = True
                message, status = 'Retour non valide ou autorisation annulée.', 400
            self.send_response(status)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.end_headers()
            self.wfile.write(message.encode())

    with http.server.HTTPServer(('127.0.0.1', 0), Callback) as server:
        redirect = f'http://127.0.0.1:{server.server_port}/oauth/callback'
        params = {'client_id': client['client_id'], 'redirect_uri': redirect,
                  'response_type': 'code', 'scope': SCOPE, 'state': state,
                  'code_challenge': pkce(verifier), 'code_challenge_method': 'S256',
                  'access_type': 'offline', 'prompt': 'consent select_account'}
        url = AUTH_URL + '?' + urllib.parse.urlencode(params)
        print('Ouverture de Google : choisissez le compte Search Console et autorisez la lecture seule.', flush=True)
        opened = subprocess.run(['/usr/bin/open', url], capture_output=True)
        if opened.returncode:
            raise SafeError('Impossible d’ouvrir le navigateur système.')
        server.timeout = 1
        deadline = time.monotonic() + 600
        while not result and time.monotonic() < deadline:
            server.handle_request()
    if result.get('denied'):
        raise SafeError('Autorisation annulée. Aucun jeton enregistré.')
    if not result.get('code'):
        raise SafeError('Délai de connexion dépassé. Relancer connect.')
    tokens = request_json(TOKEN_URL, form={
        'client_id': client['client_id'], 'client_secret': client['client_secret'],
        'grant_type': 'authorization_code', 'code': result['code'],
        'code_verifier': verifier, 'redirect_uri': redirect})
    if set(tokens.get('scope', '').split()) != {SCOPE}:
        raise SafeError('Droits accordés différents de la lecture seule attendue ; aucun jeton enregistré.')
    if not tokens.get('refresh_token'):
        raise SafeError('Google n’a pas fourni de jeton renouvelable ; aucun jeton enregistré.')
    keychain('set', client, {'refresh_token': tokens['refresh_token'], 'scope': SCOPE})
    print('Connexion enregistrée dans le Trousseau macOS. Lecture seule.', flush=True)
    return tokens['access_token']


def access_token(client):
    saved = keychain('get', client)
    if not saved or saved.get('scope') != SCOPE:
        raise SafeError('Aucune connexion en lecture seule. Lancer connect.')
    result = request_json(TOKEN_URL, form={
        'client_id': client['client_id'], 'client_secret': client['client_secret'],
        'grant_type': 'refresh_token', 'refresh_token': saved['refresh_token']})
    if not result.get('access_token'):
        raise SafeError('Jeton Google absent.')
    if result.get('scope') and set(result['scope'].split()) != {SCOPE}:
        raise SafeError('Droits du jeton inattendus.')
    if result.get('refresh_token'):
        keychain('set', client, {'refresh_token': result['refresh_token'], 'scope': SCOPE})
    return result['access_token']


def site_path(site):
    if site != 'sc-domain:conjugaison.tatitotu.ch' and site != 'https://conjugaison.tatitotu.ch/':
        raise SafeError('Seules les propriétés de conjugaison.tatitotu.ch sont autorisées par cet outil.')
    return API + '/sites/' + urllib.parse.quote(site, safe='')


def save_report(site, token, start, end):
    base = site_path(site)
    reports = {}
    for dimension in (None, 'date', 'page', 'query', 'device', 'country'):
        rows, offset, pages = [], 0, 0
        while True:
            body = {'startDate': start, 'endDate': end, 'type': 'web', 'dataState': 'final',
                    'rowLimit': 25000, 'startRow': offset}
            if dimension:
                body['dimensions'] = [dimension]
            response = request_json(base + '/searchAnalytics/query', body=body, token=token)
            batch = response.get('rows', [])
            rows.extend(batch)
            pages += 1
            if len(batch) < 25000:
                break
            offset += len(batch)
            if pages >= 20:
                raise SafeError('Extraction interrompue : limite locale atteinte ; aucune exhaustivité annoncée.')
        reports[dimension or 'totals'] = rows
    sitemaps = request_json(base + '/sitemaps', token=token)
    output = {'property': site, 'startDate': start, 'endDate': end,
              'retrievedAt': dt.datetime.now(dt.timezone.utc).isoformat(),
              'note': 'Données web finales. API limitée aux lignes exposées par Google ; requêtes anonymisées omises. Ne pas sommer les positions.',
              'reports': reports, 'sitemaps': sitemaps}
    directory = ROOT / 'reports'
    directory.mkdir(mode=0o700, exist_ok=True)
    target = directory / f'search-console-{start}-{end}-{time.time_ns()}.json'
    descriptor = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, 'w') as handle:
        json.dump(output, handle, ensure_ascii=False, indent=2)
    print('Rapport enregistré : ' + str(target))
    print(json.dumps({'totals': reports['totals'], 'rows': {k: len(v) for k, v in reports.items()}}, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('connect', 'status', 'sites', 'report', 'inspect'))
    parser.add_argument('--site', default='sc-domain:conjugaison.tatitotu.ch')
    parser.add_argument('--start')
    parser.add_argument('--end')
    parser.add_argument('--url')
    args = parser.parse_args()
    client = credentials()
    if args.command == 'status':
        print('Connexion présente dans le Trousseau.' if keychain('get', client) else 'Connexion absente.')
        return
    token = connect(client) if args.command == 'connect' else access_token(client)
    if args.command in ('connect', 'sites'):
        data = request_json(API + '/sites', token=token)
        sites = [s for s in data.get('siteEntry', []) if s.get('siteUrl') in ('sc-domain:conjugaison.tatitotu.ch', 'https://conjugaison.tatitotu.ch/')]
        print(json.dumps({'tatitotuProperties': sites}, ensure_ascii=False, indent=2))
    elif args.command == 'report':
        try:
            start, end = dt.date.fromisoformat(args.start or ''), dt.date.fromisoformat(args.end or '')
        except ValueError:
            raise SafeError('Dates --start et --end requises au format YYYY-MM-DD.') from None
        if start > end or end >= dt.date.today():
            raise SafeError('Période invalide : fin antérieure à aujourd’hui requise.')
        save_report(args.site, token, start.isoformat(), end.isoformat())
    elif args.command == 'inspect':
        site_path(args.site)
        url = urllib.parse.urlsplit(args.url or '')
        if url.scheme != 'https' or url.netloc != 'conjugaison.tatitotu.ch' or url.username or url.password:
            raise SafeError('URL HTTPS conjugaison.tatitotu.ch requise.')
        data = request_json('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
                            body={'inspectionUrl': args.url, 'siteUrl': args.site, 'languageCode': 'fr-FR'}, token=token)
        print(json.dumps(data, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except SafeError as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        print('Connexion interrompue.', file=sys.stderr)
        sys.exit(130)
    except Exception:
        print('Erreur locale inattendue ; détails masqués pour protéger les identifiants.', file=sys.stderr)
        sys.exit(1)
