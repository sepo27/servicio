---
name: tbench-spec
description: Add or update test case for specified logic
---

# Add or update a test case

Use this skill when asked to add or update a test case for specified project logic.

1. Locate the unit under test and its existing spec. Read the implementation, nearby tests, and project test scripts to understand the behavior and conventions. If the intended behavior or target cannot be determined confidently, ask a focused question before editing.

2. Check whether the project provides TBench or another shared test helper. Inspect its implementation and nearby specs, especially for available mocks. Use TBench and its mocks when available; otherwise follow the project's established test setup.

3. Write or update the focused test before changing the unit under test. Cover the requested behavior, including relevant boundary or failure cases. Keep each test shallow, with no more than 3–5 assertions; split unrelated behaviors into separate tests.

4. Run the focused test and confirm it fails for the expected behavioral reason. A test that passes before the implementation change may be a false positive; revise the test until it detects the missing or incorrect behavior. Do not proceed to implementation until the regression is demonstrated.

5. Update only the unit under test and the necessary test code. Follow layered testing: when the unit calls deeper functions, classes, or external dependencies, mock those collaborators instead of retesting their behavior here. Do not weaken assertions or bypass a failing test to obtain a pass.

6. Rerun the focused test to confirm it passes, then run other directly relevant checks according to the project's scripts and report what was verified.