import unittest
from audio import Outputs


class Recovery(unittest.TestCase):
    def test_a_keeps_playing_while_b_is_missing(self):
        state = Outputs()
        state.disconnect("B")
        self.assertEqual(state.playing, {"A"})
        self.assertEqual(state.warnings, {"B": "disconnected"})

    def test_b_returns_and_its_warning_clears(self):
        state = Outputs()
        state.disconnect("B")
        state.reconnect("B")
        self.assertEqual(state.playing, {"A", "B"})
        self.assertEqual(state.warnings, {})

    def test_unrelated_a_warning_survives_repeated_b_recovery(self):
        state = Outputs()
        state.warnings["A"] = "volume-limited"
        state.disconnect("B")
        state.reconnect("B")
        state.reconnect("B")
        self.assertEqual(state.warnings, {"A": "volume-limited"})
