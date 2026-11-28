"""Offline checks only: no Google requests and no real Keychain access."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('gsc', Path(__file__).with_name('search-console.py'))
gsc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gsc)


class SecurityChecks(unittest.TestCase):
    def test_pkce_rfc7636(self):
        self.assertEqual(
            gsc.pkce('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
            'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')

    def test_callback_requires_state_code_and_correct_path(self):
        self.assertEqual(gsc.callback_result('/oauth/callback?state=expected&code=dummy', 'expected'), 'dummy')
        for path in ('/oauth/callback?state=wrong&code=dummy',
                     '/elsewhere?state=expected&code=dummy',
                     '/oauth/callback?state=expected',
                     '/oauth/callback?state=expected&error=access_denied'):
            with self.subTest(path=path), self.assertRaises(gsc.SafeError):
                gsc.callback_result(path, 'expected')

    def test_property_boundaries(self):
        for site in ('sc-domain:conjugaison.tatitotu.ch', 'https://conjugaison.tatitotu.ch/'):
            self.assertTrue(gsc.site_path(site).startswith(gsc.API))
        for site in ('sc-domain:le-objet.ch', 'sc-domain:example.com', 'https://conjugaison.tatitotu.ch.evil/', 'http://conjugaison.tatitotu.ch/'):
            with self.subTest(site=site), self.assertRaises(gsc.SafeError):
                gsc.site_path(site)

    def test_secrets_never_sent_to_another_host(self):
        with patch.object(gsc.urllib.request, 'urlopen', side_effect=AssertionError('Network prohibited')):
            for url in ('https://evil.example/token', 'https://www.googleapis.com.evil/webmasters/v3/sites'):
                with self.subTest(url=url), self.assertRaises(gsc.SafeError):
                    gsc.request_json(url, token='DUMMY')

    def test_rejects_non_readonly_cached_credentials(self):
        with patch.object(gsc, 'keychain', return_value={'scope': 'https://www.googleapis.com/auth/webmasters', 'refresh_token': 'DUMMY'}), \
                patch.object(gsc, 'request_json', side_effect=AssertionError('Network prohibited')):
            with self.assertRaises(gsc.SafeError):
                gsc.access_token({'client_id': 'DUMMY'})
        self.assertEqual(gsc.SCOPE, 'https://www.googleapis.com/auth/webmasters.readonly')


if __name__ == '__main__':
    unittest.main(verbosity=2)
