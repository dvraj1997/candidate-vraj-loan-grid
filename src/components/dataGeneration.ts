import { faker } from "@faker-js/faker";
import { shallowRef } from "vue";

interface Loan {
  id: number;
  borrowerName: string;
  amount: number;
  status: string;
  closeDate: string;
}

const statuses = ["Pending", "Approved", "Rejected", "Closed"];

function generateLoans(count: number): Loan[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    borrowerName: faker.person.firstName(),
    amount: faker.number.int({ min: 1000, max: 50000 }),
    status: faker.helpers.arrayElement(statuses),
    closeDate: faker.date.future({ years: 2 }).toISOString().split("T")[0],
  }));
}

export const loanList = shallowRef<Loan[]>(generateLoans(50000)); // big dataset
