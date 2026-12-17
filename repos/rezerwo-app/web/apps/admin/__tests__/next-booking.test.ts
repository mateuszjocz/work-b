import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { formatOfficeBookingSlot } from "@rezerwo/date-utils";
import { nextBooking } from "../components/next-booking";

const base: Booking = { id: "x", roomId: "wisla", roomName: "Wisła", office: "Warszawa", startsAt: "", endsAt: "", title: "t", attendees: 1, status: "confirmed" };
const b = (id: string, startsAt: string, endsAt: string, extra: Partial<Booking> = {}): Booking => ({ ...base, id, startsAt, endsAt, ...extra });
const now = new Date("2026-12-17T10:30:00Z");

describe("nextBooking", () => {
  it("picks the earliest confirmed booking regardless of input order", () => {
    const list = [b("late", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z"), b("early", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"), b("mid", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z")];
    expect(nextBooking(list, "wisla", now)?.id).toBe("early");
  });
  it("treats an ongoing meeting as the next one", () => {
    const list = [b("next", "2026-12-17T12:00:00Z", "2026-12-17T13:00:00Z"), b("ongoing", "2026-12-17T10:00:00Z", "2026-12-17T11:00:00Z")];
    expect(nextBooking(list, "wisla", now)?.id).toBe("ongoing");
  });
  it("skips finished meetings, including one ending exactly now", () => {
    const list = [b("past", "2026-12-17T08:00:00Z", "2026-12-17T09:00:00Z"), b("edge", "2026-12-17T09:30:00Z", "2026-12-17T10:30:00Z"), b("next", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z")];
    expect(nextBooking(list, "wisla", now)?.id).toBe("next");
  });
  it("skips cancelled bookings", () => {
    const list = [b("cancelled", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", { status: "cancelled" }), b("next", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z")];
    expect(nextBooking(list, "wisla", now)?.id).toBe("next");
  });
  it("matches by roomId only", () => {
    const list = [b("other", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", { roomId: "wisla-2", roomName: "Wisła" }), b("mine", "2026-12-19T08:00:00Z", "2026-12-19T09:00:00Z")];
    expect(nextBooking(list, "wisla", now)?.id).toBe("mine");
  });
  it("returns undefined when only cancelled or past bookings exist", () => {
    const list = [b("c", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", { status: "cancelled" }), b("p", "2026-12-16T08:00:00Z", "2026-12-16T09:00:00Z")];
    expect(nextBooking(list, "wisla", now)).toBeUndefined();
    expect(nextBooking([], "wisla", now)).toBeUndefined();
  });
});

describe("formatOfficeBookingSlot", () => {
  it("formats day and hours in the office time zone", () => {
    expect(formatOfficeBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
    expect(formatOfficeBookingSlot("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });
  it("uses the office date when it differs from the UTC date", () => {
    expect(formatOfficeBookingSlot("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw")).toBe("19 gru, 00:30–01:30");
  });
  it("follows daylight saving time", () => {
    expect(formatOfficeBookingSlot("2026-07-01T08:00:00Z", "2026-07-01T09:00:00Z", "Europe/Warsaw")).toBe("1 lip, 10:00–11:00");
    expect(formatOfficeBookingSlot("2026-07-01T09:00:00Z", "2026-07-01T10:00:00Z", "Europe/Lisbon")).toBe("1 lip, 10:00–11:00");
  });
});
