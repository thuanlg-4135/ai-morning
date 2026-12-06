# Bug verification: reconnect clears the affected device

- Slug: audio-reconnect
- Tested: 2026-12-07
- Assessment: ./assessment.md
- Fix: ./fix.md
- Result: verified

## Summary

The three acceptance tests pass with the original test file unchanged.

## Checks Performed

| Check | Command / Action | Result | Notes |
| --- | --- | --- | --- |
| Reproduction and regression | python -m unittest -v | pass, exit 0 | A keeps playing; B recovers and its warning clears; unrelated A warning survives repeated B recovery. |

## Output Excerpts

`Ran 3 tests in 0.000s`
`OK`

## Residual Risks

Events are simulated Python calls. Hardware, browser routing and OS timing need separate integration coverage.

## Recommendation

Close the fixture issue. Validate in Chrome before claiming that a real extension was fixed.
