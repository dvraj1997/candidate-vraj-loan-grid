import { mount } from "@vue/test-utils";
import { describe, it, expect, vi } from "vitest";
import LoanTable from "./components/LoanTable.vue";
// import { loanList } from "../dataGeneration"; // your mock data

describe("LoanTable.vue", () => {
  it("renders table headers correctly", () => {
    const wrapper = mount(LoanTable);
    const headers = wrapper.findAll("th");
    const headerTexts = headers.map((h) => h.text());
    expect(headerTexts).toEqual([
      "Id",
      "Borrower Name",
      "Amount",
      "Status",
      "Close Date",
    ]);
  });

  it("renders initial rows according to default page size", () => {
    const wrapper = mount(LoanTable);
    const rows = wrapper.findAll("tbody tr");
    expect(rows.length).toBeLessThanOrEqual(25); // default pageSize
  });

  it("filters rows by search query", async () => {
    const wrapper = mount(LoanTable);
    const input = wrapper.find('input[placeholder="Search borrower, status, ID..."]');

    await input.setValue("Approved");
    const rows = wrapper.findAll("tbody tr");
    expect(rows.every(row => row.text().includes("Approved"))).toBe(true);
  });

  it("filters rows by status dropdown", async () => {
    const wrapper = mount(LoanTable);
    const select = wrapper.find("select");
    await select.setValue("Rejected");

    const rows = wrapper.findAll("tbody tr");
    expect(rows.every(row => row.text().includes("Rejected"))).toBe(true);
  });

  it("filters rows by min/max amount", async () => {
    const wrapper = mount(LoanTable);
    const minInput = wrapper.find('input[placeholder="Min Amount"]');
    const maxInput = wrapper.find('input[placeholder="Max Amount"]');

    await minInput.setValue(5000);
    await maxInput.setValue(10000);

    const rows = wrapper.findAll("tbody tr");
    rows.forEach(row => {
      const amount = Number(row.findAll("td")[2].text());
      expect(amount).toBeGreaterThanOrEqual(5000);
      expect(amount).toBeLessThanOrEqual(10000);
    });
  });

  it("sorts rows when column header is clicked", async () => {
    const wrapper = mount(LoanTable);
    const amountHeader = wrapper.find("th:contains('Amount')");

    await amountHeader.trigger("click"); // asc
    const rowsAsc = wrapper.findAll("tbody tr").map(row => Number(row.findAll("td")[2].text()));
    expect(rowsAsc).toEqual([...rowsAsc].sort((a, b) => a - b));

    await amountHeader.trigger("click"); // desc
    const rowsDesc = wrapper.findAll("tbody tr").map(row => Number(row.findAll("td")[2].text()));
    expect(rowsDesc).toEqual([...rowsDesc].sort((a, b) => b - a));
  });

  it("updates displayed rows when page size changes", async () => {
    const wrapper = mount(LoanTable);
    const select = wrapper.find(".page-size-select");
    await select.setValue("50");
    const rows = wrapper.findAll("tbody tr");
    expect(rows.length).toBeLessThanOrEqual(50);
  });

  it("shows 'No results found' message when filter yields empty data", async () => {
    const wrapper = mount(LoanTable);
    const input = wrapper.find('input[placeholder="Search borrower, status, ID..."]');
    await input.setValue("nonexistent name");

    expect(wrapper.text()).toContain("No results found");
  });

  it("shows loading indicator during infinite scroll", async () => {
    const wrapper = mount(LoanTable);

    // mock window scroll
    Object.defineProperty(window, "innerHeight", { value: 1000 });
    Object.defineProperty(window, "scrollY", { value: 1000 });
    Object.defineProperty(document.body, "scrollHeight", { value: 1000 });

    // window.dispatchEvent(new Event("scroll"));

    expect(wrapper.find(".loading-indicator").exists()).toBe(true);
  });
});

