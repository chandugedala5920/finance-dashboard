import { Transaction, TransactionCategory } from "@/types";

// Seeded PRNG (mulberry32) — produces identical sequences on server and client
function createRng(seed: number) {
  let s = seed;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(0xdeadbeef);

function randomBetween(min: number, max: number) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

const categories: { cat: TransactionCategory; type: "income" | "expense"; merchants: string[] }[] = [
  { cat: "Salary", type: "income", merchants: ["Acme Corp", "TechStart Inc", "Global Solutions"] },
  { cat: "Freelance", type: "income", merchants: ["Fiverr", "Upwork", "Direct Client"] },
  { cat: "Investment", type: "income", merchants: ["Zerodha", "Groww", "Coin"] },
  { cat: "Food & Dining", type: "expense", merchants: ["Swiggy", "Zomato", "Dominos", "McDonald's", "Local Restaurant"] },
  { cat: "Transport", type: "expense", merchants: ["Ola", "Uber", "Rapido", "APSRTC", "Petrol Bunk"] },
  { cat: "Shopping", type: "expense", merchants: ["Amazon", "Flipkart", "Myntra", "Meesho", "Local Store"] },
  { cat: "Entertainment", type: "expense", merchants: ["Netflix", "Spotify", "Amazon Prime", "Hotstar", "PVR Cinemas"] },
  { cat: "Healthcare", type: "expense", merchants: ["Apollo Pharmacy", "Netmeds", "City Hospital", "Diagnostic Lab"] },
  { cat: "Housing", type: "expense", merchants: ["Landlord", "Housing Society", "Property Tax"] },
  { cat: "Utilities", type: "expense", merchants: ["APSEB", "Jio", "Airtel", "Water Board", "Gas Agency"] },
  { cat: "Education", type: "expense", merchants: ["Udemy", "Coursera", "Byju's", "School Fees"] },
  { cat: "Travel", type: "expense", merchants: ["MakeMyTrip", "Goibibo", "IRCTC", "Air India"] },
];

const descriptions: Record<string, string[]> = {
  "Salary": ["Monthly salary", "Performance bonus", "Annual increment"],
  "Freelance": ["Project payment", "Consulting fee", "Design work"],
  "Investment": ["Dividend received", "Mutual fund return", "Stock profit"],
  "Food & Dining": ["Lunch order", "Dinner delivery", "Grocery shopping", "Coffee & snacks"],
  "Transport": ["Cab ride", "Auto fare", "Fuel refill", "Bus ticket"],
  "Shopping": ["Clothing purchase", "Electronics", "Home essentials", "Books"],
  "Entertainment": ["Monthly subscription", "Movie tickets", "Game purchase"],
  "Healthcare": ["Medicine purchase", "Doctor consultation", "Health checkup"],
  "Housing": ["Monthly rent", "Maintenance charge", "Electricity deposit"],
  "Utilities": ["Electricity bill", "Mobile recharge", "Internet bill", "Gas refill"],
  "Education": ["Course enrollment", "Study material", "Workshop fee"],
  "Travel": ["Flight booking", "Hotel stay", "Train ticket"],
  "Other": ["Miscellaneous expense"],
};

function generateTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  let id = 1;

  // Generate 6 months of data
  const now = new Date();
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const year = now.getFullYear();
    const month = now.getMonth() - monthOffset;
    const adjustedDate = new Date(year, month, 1);

    // Salary income always first of month
    transactions.push({
      id: `txn-${id++}`,
      date: new Date(adjustedDate.getFullYear(), adjustedDate.getMonth(), 1).toISOString(),
      amount: randomBetween(65000, 85000),
      category: "Salary",
      type: "income",
      description: "Monthly salary",
      merchant: "TechStart Inc",
    });

    // Freelance income (2-3 per month)
    const freelanceCount = randomBetween(1, 3);
    for (let i = 0; i < freelanceCount; i++) {
      transactions.push({
        id: `txn-${id++}`,
        date: new Date(adjustedDate.getFullYear(), adjustedDate.getMonth(), randomBetween(5, 28)).toISOString(),
        amount: randomBetween(5000, 25000),
        category: "Freelance",
        type: "income",
        description: descriptions["Freelance"][randomBetween(0, 2)],
        merchant: categories[1].merchants[randomBetween(0, 2)],
      });
    }

    // Investment income (0-1 per month)
    if (rng() > 0.4) {
      transactions.push({
        id: `txn-${id++}`,
        date: new Date(adjustedDate.getFullYear(), adjustedDate.getMonth(), randomBetween(10, 25)).toISOString(),
        amount: randomBetween(1000, 8000),
        category: "Investment",
        type: "income",
        description: descriptions["Investment"][randomBetween(0, 2)],
        merchant: categories[2].merchants[randomBetween(0, 2)],
      });
    }

    // Expense categories
    const expenseCategories = categories.slice(3);
    for (const ec of expenseCategories) {
      const count = randomBetween(ec.cat === "Food & Dining" ? 8 : 1, ec.cat === "Food & Dining" ? 20 : 4);
      for (let i = 0; i < count; i++) {
        let amount = 0;
        switch (ec.cat) {
          case "Food & Dining": amount = randomBetween(80, 1200); break;
          case "Transport": amount = randomBetween(50, 800); break;
          case "Shopping": amount = randomBetween(200, 5000); break;
          case "Entertainment": amount = randomBetween(99, 1500); break;
          case "Healthcare": amount = randomBetween(200, 3000); break;
          case "Housing": amount = randomBetween(8000, 15000); break;
          case "Utilities": amount = randomBetween(200, 2000); break;
          case "Education": amount = randomBetween(500, 5000); break;
          case "Travel": amount = randomBetween(1000, 12000); break;
          default: amount = randomBetween(100, 1000);
        }
        transactions.push({
          id: `txn-${id++}`,
          date: new Date(adjustedDate.getFullYear(), adjustedDate.getMonth(), randomBetween(1, 28)).toISOString(),
          amount,
          category: ec.cat,
          type: "expense",
          description: descriptions[ec.cat]?.[randomBetween(0, (descriptions[ec.cat]?.length ?? 1) - 1)] ?? "Expense",
          merchant: ec.merchants[randomBetween(0, ec.merchants.length - 1)],
        });
      }
    }
  }

  // Sort by date descending
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export const mockTransactions: Transaction[] = generateTransactions();

export const CATEGORY_COLORS: Record<string, string> = {
  "Food & Dining": "#f97316",
  "Transport": "#3b82f6",
  "Shopping": "#a855f7",
  "Entertainment": "#ec4899",
  "Healthcare": "#10b981",
  "Housing": "#f59e0b",
  "Utilities": "#6366f1",
  "Travel": "#14b8a6",
  "Education": "#8b5cf6",
  "Salary": "#22c55e",
  "Freelance": "#06b6d4",
  "Investment": "#84cc16",
  "Other": "#94a3b8",
};
