<script setup lang="ts">
import { ref, computed, watch } from "vue";
import type { Loan, ariatype } from "../types/loan";
// import loans from "../data/loans_500.json";
import { loanList } from "./dataGeneration";
// full dataset
// const loanList = loanList as Loan[];
const loading = ref(false);

const columns: { label: string; key: keyof Loan }[] = [
  { label: "Id", key: "id" },
  { label: "Borrower Name", key: "borrowerName" },
  { label: "Amount", key: "amount" },
  { label: "Status", key: "status" },
  { label: "Close Date", key: "closeDate" },
];

// ----------------- Filters -----------------
const searchQuery = ref<string>("");
const statusOptions = ["All", "Pending", "Approved", "Rejected", "Closed"];
const statusFilter = ref<string>("All");

// (Optional) numeric/date filters
const minAmount = ref<number | null>(null);
const maxAmount = ref<number | null>(null);
const startDate = ref<string>("");
const endDate = ref<string>("");

// ----------------- Sorting -----------------
type SortState = "asc" | "desc" | "none";
const sortColumn = ref<keyof Loan | null>(null);
const sortDirection = ref<SortState>("none");

function toggleSort(column: keyof Loan) {
  if (sortColumn.value !== column) {
    sortColumn.value = column;
    sortDirection.value = "asc";
  } else {
    if (sortDirection.value === "asc") sortDirection.value = "desc";
    else if (sortDirection.value === "desc") sortDirection.value = "none";
    else sortDirection.value = "asc";
  }
}

// ----------------- Page size & Infinite Scroll -----------------
const pageSizeOptions = [25, 50, 100];
const pageSize = ref<number>(25);
const displayCount = ref<number>(pageSize.value);

watch(pageSize, (newSize) => {
  displayCount.value = newSize;
  //   setTimeout(() => {
  //     displayCount.value = newSize;
  //   }, 3000);
});

// ----------------- Filtered + Sorted + Paginated Data -----------------
const processedLoans = computed(() => {
  let data = [...loanList.value];

  // ✅ Filters
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    data = data.filter(
      (loan) =>
        loan.borrowerName.toLowerCase().includes(query) ||
        loan.status.toLowerCase().includes(query) ||
        loan.id.toString().includes(query)
    );
  }

  if (statusFilter.value !== "All") {
    data = data.filter((loan) => loan.status === statusFilter.value);
  }

  if (minAmount.value !== null) {
    data = data.filter((loan) => loan.amount >= minAmount.value!);
  }

  if (maxAmount.value !== null) {
    data = data.filter((loan) => loan.amount <= maxAmount.value!);
  }

  if (startDate.value) {
    data = data.filter((loan) => loan.closeDate >= startDate.value);
  }

  if (endDate.value) {
    data = data.filter((loan) => loan.closeDate <= endDate.value);
  }

  // ✅ Sorting
  if (sortColumn.value && sortDirection.value !== "none") {
    const dir = sortDirection.value === "asc" ? 1 : -1;
    data = data.sort((a, b) => {
      const col = sortColumn.value as keyof Loan;
      const valA = a[col];
      const valB = b[col];
      if (valA < valB) return -1 * dir;
      if (valA > valB) return 1 * dir;
      return 0;
    });
  }

  // ✅ Pagination (infinite scroll style)
  return data.slice(0, displayCount.value);
});

// ----------------- Infinite Scroll -----------------
// function handleScroll() {
//   const nearBottom =
//     window.innerHeight + window.scrollY >= document.body.scrollHeight - 50;
//   if (nearBottom && displayCount.value < loanList.length) {
//     displayCount.value += pageSize.value;
//   }
// }

function handleScroll() {
  const nearBottom =
    window.innerHeight + window.scrollY >= document.body.scrollHeight - 50;

  if (
    nearBottom &&
    displayCount.value < loanList.value.length &&
    !loading.value
  ) {
    loading.value = true;

    // simulate 3s delay
    setTimeout(() => {
      displayCount.value += pageSize.value;
      loading.value = false;
    }, 500);
  }
}

import { onMounted, onUnmounted } from "vue";
onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});
onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<template>
  <div>
    <!-- 🔎 Global Filters -->
    <div class="filters sticky-filters">
      <input
        type="text"
        v-model="searchQuery"
        placeholder="Search borrower, status, ID..."
      />

      <select v-model="statusFilter">
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>

      <!-- Optional extra filters -->
      <input
        type="number"
        v-model.number="minAmount"
        placeholder="Min Amount"
      />
      <input
        type="number"
        v-model.number="maxAmount"
        placeholder="Max Amount"
      />
      <input type="date" v-model="startDate" />
      <input type="date" v-model="endDate" />
    </div>

    <!-- Page size selector -->
    <div class="page-size-container">
      <label for="pageSize" class="page-size-label">Rows per page:</label>
      <select id="pageSize" v-model.number="pageSize" class="page-size-select">
        <option v-for="size in pageSizeOptions" :key="size" :value="size">
          {{ size }}
        </option>
      </select>
    </div>

    <!-- Data table -->
    <table class="loan-table">
      <thead class="sticky-filters">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :aria-sort:ariatype="
              sortColumn === col.key ? sortDirection : 'none'
            "
            @click="toggleSort(col.key)"
            class="sortable"
          >
            {{ col.label }}
            <span v-if="sortColumn === col.key">
              {{
                sortDirection === "asc"
                  ? "▲"
                  : sortDirection === "desc"
                  ? "▼"
                  : ""
              }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loan in processedLoans" :key="loan.id">
          <td>{{ loan.id }}</td>
          <td>{{ loan.borrowerName }}</td>
          <td>{{ loan.amount }}</td>
          <td>{{ loan.status }}</td>
          <td>{{ loan.closeDate }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <!-- Loading indicator -->
  <div v-if="loading" class="loading-indicator">Loading more rows...</div>

  <div v-if="!loading && processedLoans.length === 0" class="no-results">
    No results found.
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.filters input,
.filters select {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.loan-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ddd;
}

.loan-table th,
.loan-table td {
  padding: 10px;
  border: 1px solid #ddd;
}

.loan-table th {
  background-color: #f4f4f4;
  cursor: pointer;
  user-select: none;
}

.sortable {
  position: relative;
}

.page-size-container {
  margin-bottom: 10px;
}
.loan-table tbody tr:nth-child(odd) {
  background-color: #fafafa; /* light gray */
}

.loan-table tbody tr:nth-child(even) {
  background-color: #ffffff; /* white */
}

.loan-table tbody tr:hover {
  background-color: #e6f2ff; /* soft blue highlight on hover */
  transition: background-color 0.2s ease-in-out;
}

.loading-indicator {
  text-align: center;
  padding: 12px;
  font-weight: bold;
  color: #007bff;
  font-size: 14px;
}

.page-size-container {
  display: flex;
  align-items: center;
  gap: 8px; /* space between label and select */
  margin-bottom: 15px;
  font-family: Arial, sans-serif;
}

.page-size-label {
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

.page-size-select {
  padding: 6px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.sticky-filters {
  position: sticky;
  top: 0;
  background-color: #fff;
  z-index: 3;
  padding: 10px 0;
}

.page-size-select:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
}

.page-size-select option {
  padding: 4px 8px;
}

.no-results {
  text-align: center;
  padding: 20px;
  margin-top: 15px;
  font-size: 16px;
  font-weight: 500;
  color: #666;           /* gray text */
  background-color: #f9f9f9; /* subtle light background */
  border: 1px solid #ddd;
  border-radius: 6px;
}


</style>
