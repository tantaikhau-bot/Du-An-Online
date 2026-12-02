"""V35.2.9: no-network regression for audio upstream rate limiting."""
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
import server
class AudioBackoff(unittest.TestCase):
 def test_host_cooldown_and_cached_audio(self):
  with patch.multiple(server,_audio_cache151={},_audio_retry151={},_audio_host_retry3529={},_audio_failures3529={}):
   with patch.object(server.time,'monotonic',return_value=100):
    with patch.object(server,'urlopen',side_effect=HTTPError('https://sfxmint.com',429,'Too Many Requests',{},None)) as fetch:
     self.assertIsNone(server.audio_asset151('birds'))
     self.assertIsNone(server.audio_asset151('grass'))
     self.assertEqual(fetch.call_count,1)
     self.assertEqual(server._audio_host_retry3529['sfxmint.com'],220)
     server._audio_cache151['grass']=(b'ID3'+bytes(200),'audio/mpeg')
     self.assertIsNotNone(server.audio_asset151('grass'))
     self.assertEqual(fetch.call_count,1)
     self.assertIsNone(server.audio_asset151('day'))
     self.assertEqual(fetch.call_count,2)
   with patch.object(server.time,'monotonic',return_value=221):
    with patch.object(server,'urlopen',side_effect=OSError('offline')) as fetch:
     self.assertIsNone(server.audio_asset151('birds'))
     self.assertEqual(fetch.call_count,1)
     self.assertEqual(server._audio_retry151['birds'],311)
if __name__=='__main__':unittest.main()
