# NeuroNest — Testing Guidelines

This document outlines the testing strategy, test suites, and compile-time validation procedures for the NeuroNest application.

---

## 1. Test Architecture

The project maintains a unit test suite under the `__tests__/` directory. Tests are executed using Jest and validate core algorithms, state management, and network proxies:

- **AI Router Proxy Mocking**: Tests verify client router actions by mocking global `fetch` requests and testing response transformations.
- **Storage Layer Validation**: Tests verify that local storage reads and writes enforce Zod schema validation, falling back to empty states when storage is corrupted.
- **Stress & Exam Engine**: Tests verify countdown calculations and category mapping.
- **Gamification Mechanics**: Tests verify XP-to-level thresholds, badge unlocks, and day streak validation.

---

## 2. Test Execution Command

To run the unit test suite locally:

```bash
npm test -- --forceExit
```

This commands executes Jest with a auto-exit flag to ensure background handles are closed.

---

## 3. Test Suites Inventory

Our active test suites include:

1. **`__tests__/aiRouter.test.ts`**: Verifies client-side router fetching behavior and data parsing.
2. **`__tests__/storage.test.ts`**: Verifies validation and recovery when loading profile state.
3. **`__tests__/gamification.test.ts`**: Verifies XP points, level progression boundary limits, and badge allocations.
4. **`__tests__/stressEngine.test.ts`**: Verifies stress level mapping, phase tracking, and exam countdown days.
5. **`__tests__/validators.test.ts`**: Verifies correct Zod schema validation behavior on valid/invalid inputs.
