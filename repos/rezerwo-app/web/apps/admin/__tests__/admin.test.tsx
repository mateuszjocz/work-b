import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminPage from "../components/AdminPage";

function roomsTable() { return screen.getByRole("heading", { name: "Sale biura" }).closest("section")!.querySelector("table")!; }
function rowOf(name: string) { return within(roomsTable()).getByText(name).closest("tr")!; }

describe("admin page", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("shows the two manager screens", () => { render(<AdminPage />); expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument(); expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument(); });

  it("adds the next booking column as the last rooms column", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-23T09:30:00Z"));
    render(<AdminPage />);
    await screen.findAllByText("Wisła");
    const headers = within(roomsTable()).getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    expect(rowOf("Wisła")).toHaveTextContent("23 lis, 10:00–11:00");
    expect(rowOf("Narew")).toHaveTextContent("24 lis, 12:00–13:00");
    expect(within(rowOf("Odra")).getAllByRole("cell").at(-1)).toHaveTextContent("brak");
  });

  it("uses the office time zone and updates when switching office", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-24T00:00:00Z"));
    render(<AdminPage />);
    await screen.findAllByText("Wisła");
    expect(within(rowOf("Wisła")).getAllByRole("cell").at(-1)).toHaveTextContent("brak");
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(within(rowOf("Tejo")).getAllByRole("cell").at(-1)).toHaveTextContent("brak");
    expect(rowOf("Douro")).toHaveTextContent("25 lis, 10:00–11:00");
    expect(within(rowOf("Sado")).getAllByRole("cell").at(-1)).toHaveTextContent("brak");
  });
});
