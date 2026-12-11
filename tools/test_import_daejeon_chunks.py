"""Offline format regressions: python -m unittest discover -s tools -p test_import_daejeon_chunks.py"""
import struct
import unittest
from import_daejeon_chunks import buildings, roads, local_xy, source_xy, slot

def macro(magic, index, payload):
    head = 4104
    return magic + struct.pack("<1025I", *[head + (len(payload) if i > index else 0)
                                          for i in range(1025)]) + payload

class ImportTests(unittest.TestCase):
    def test_projection_origin(self):
        self.assertEqual(local_xy(*source_xy(127.361,36.37)), [0,0])
        self.assertGreater(local_xy(*source_xy(127.37,36.37))[0],0)
        self.assertGreater(local_xy(*source_xy(127.361,36.36))[1],0)

    def test_building_and_shop(self):
        # Source tile (0,0), one oriented rectangular apartment and one shop.
        name = "성심당".encode("utf-8")
        payload = struct.pack("<HHBBHHBB",1,16,60,0,16000,16000,40,32)
        payload += struct.pack("<BHHBB",1,16000,16000,2,len(name)) + name
        if len(payload)%2: payload += b"\0"
        b,s = buildings(macro(b"SKRB",0,payload),0,0)
        self.assertEqual(len(b),1)
        self.assertEqual(b[0]["style"],"tower")
        self.assertEqual(b[0]["h"],30)
        self.assertEqual(len(b[0]["p"]),4)
        self.assertEqual(s[0]["name"],"성심당")
        self.assertEqual(s[0]["p"],local_xy(0,0))
        self.assertEqual(buildings(None,0,0),([],[]))

    def test_roads_and_slot_boundary(self):
        payload = struct.pack("<HBBHHhhhh",1,2,1,120,2,-100,0,100,0)
        data = macro(b"SKRR",33,payload)
        r = roads(data,1,1)
        self.assertEqual(len(r),1)
        self.assertEqual(r[0]["tags"]["width"],12)
        self.assertEqual(r[0]["sourceFlags"],1)
        self.assertEqual(r[0]["p"],[local_xy(740,750),local_xy(760,750)])
        self.assertIsNone(slot(data,0,1))
        self.assertEqual(roads(None,1,1),[])

if __name__ == "__main__":
    unittest.main()
