# Bug assessment: wrong warning cleared on recovery

- Slug: audio-reconnect
- Created: 2026-12-07
- Source: pasted text
- Verdict: valid
- Severity: medium

## Report

Output A must keep playing if B disconnects. Reconnecting B clears its stale warning and preserves unrelated warnings, even if the recovery signal repeats.

## Symptom

After B returns, B is playing but its warning is still visible. A separate limit warning on A is erased.

## Reproduction

1. Set A's warning to "volume-limited".
2. Disconnect B, reconnect B twice.
3. Observe the warnings map. The full acceptance suite returns exit 1 and two failures.

## Suspected Code Paths

`audio.py:12`, Outputs.reconnect, hardcodes the warning key. The disconnect method stores the warning under its device argument.

## Root Cause Hypothesis

High confidence: the recorded error is associated with B but recovery removes A's entry. Repeated removal leaves B's warning in place.

## Proposed Remediation

Pass the recovered device ID to the dictionary pop and keep its default to support a repeated event. Modify only audio.py. The existing three acceptance tests cover the affected behavior.

## Risks & Considerations

A bulk clear would erase unrelated warnings. The device model simulates events in memory.

## Open Questions

None within the fixture.
