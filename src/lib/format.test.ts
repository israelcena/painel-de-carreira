import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import {
  dateToInput,
  formatDate,
  formatDateTime,
  formatMonth,
  isPastDay,
} from "./format.ts";

// 22:30 on Dec 7 in São Paulo, but already Dec 8 in UTC (where the server runs)
const LATE_EVENING = new Date("2026-12-08T01:30:00Z");

describe("date formatting uses the app's time zone, not the runtime's", () => {
  afterEach(() => mock.timers.reset());

  it("formats dates and times in America/Sao_Paulo", () => {
    assert.equal(formatDate(LATE_EVENING), "07/12/2026");
    assert.equal(formatDateTime(LATE_EVENING), "07/12/2026, 22:30");
    assert.equal(formatDate(LATE_EVENING.toISOString()), "07/12/2026");
    assert.equal(formatDate(null), "—");
  });

  it("formats months in America/Sao_Paulo", () => {
    assert.equal(formatMonth(new Date("2026-12-15T12:00:00Z")), "dez de 26");
    // Midnight UTC on the 1st is still the last day of the month before there
    assert.equal(formatMonth(new Date("2026-12-01T00:00:00Z")), "nov de 26");
  });

  it("gives <input type=date> the São Paulo calendar day", () => {
    assert.equal(dateToInput(LATE_EVENING), "2026-12-07");
    assert.equal(dateToInput(null), "");
  });

  it("compares days in America/Sao_Paulo for overdue checks", () => {
    mock.timers.enable({ apis: ["Date"], now: LATE_EVENING });
    // Same São Paulo day, even though UTC already moved on
    assert.equal(isPastDay(new Date("2026-12-07T03:00:00Z")), false);
    // 23:59 on Dec 6 in São Paulo
    assert.equal(isPastDay(new Date("2026-12-07T02:59:00Z")), true);
  });
});
