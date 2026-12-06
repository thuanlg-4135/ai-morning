class Outputs:
    def __init__(self):
        self.playing = {"A", "B"}
        self.warnings = {}

    def disconnect(self, device):
        self.playing.discard(device)
        self.warnings[device] = "disconnected"

    def reconnect(self, device):
        self.playing.add(device)
        self.warnings.pop("A", None)
