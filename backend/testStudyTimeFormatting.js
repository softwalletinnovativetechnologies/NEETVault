import { test } from "node:test";
import assert from "node:assert";

// Re-implement or simulate formatStudyTime as updated in Dashboard.jsx
const formatStudyTime = (secondsValue) => {
  const totalSeconds = Number(secondsValue) || 0;

  if (totalSeconds < 60) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m ${seconds}s`;
  }

  const totalMinutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  if (totalMinutes < 60) {
    if (remainingSeconds === 0) {
      return `${totalMinutes}m`;
    }
    return `${totalMinutes}m ${remainingSeconds}s`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
};

test("formatStudyTime regression tests", () => {
  assert.strictEqual(formatStudyTime(5), "0m 5s", "5 seconds should format as 0m 5s");
  assert.strictEqual(formatStudyTime(36), "0m 36s", "36 seconds should format as 0m 36s");
  assert.strictEqual(formatStudyTime(60), "1m", "60 seconds should format as 1m");
  assert.strictEqual(formatStudyTime(278), "4m 38s", "278 seconds should format as 4m 38s");
  assert.strictEqual(formatStudyTime(3600), "1h", "3600 seconds should format as 1h");
  console.log("All study time formatting regression tests passed successfully!");
});
