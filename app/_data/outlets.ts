export type OutletStatus = "critical" | "watch" | "healthy";

export type Outlet = {
  id: string;
  name: string;
  city: string;
  state: "Gujarat" | "Maharashtra";
  manager: string;
  managerInitials: string;
  managerContact: string;
  openedYear: number;
  status: OutletStatus;
  todaySales: number; // in ₹
  targetSales: number;
  yesterdaySales: number;
  sameDayLastWeekSales: number; // Monday last week — the honest comparison for QSR
  weekendDelta: number; // percent change vs prior weekend
  rating: number;
  staffStrength: number;
  flag?: string; // short callout for status
};

export const OUTLETS: Outlet[] = [
  {
    id: "ahmedabad-satellite",
    name: "Ahmedabad Satellite",
    city: "Ahmedabad",
    state: "Gujarat",
    manager: "Priya Shah",
    managerInitials: "PS",
    managerContact: "priya.shah@chain.example",
    openedYear: 2022,
    status: "critical",
    todaySales: 28000,
    targetSales: 48000,
    yesterdaySales: 33000,
    sameDayLastWeekSales: 34000,
    weekendDelta: -18,
    rating: 3.9,
    staffStrength: 4,
    flag: "Saturday sales −18% · 56-min SLA",
  },
  {
    id: "ahmedabad-bodakdev",
    name: "Ahmedabad Bodakdev",
    city: "Ahmedabad",
    state: "Gujarat",
    manager: "Amit Patel",
    managerInitials: "AP",
    managerContact: "amit.patel@chain.example",
    openedYear: 2021,
    status: "healthy",
    todaySales: 51000,
    targetSales: 48000,
    yesterdaySales: 47000,
    sameDayLastWeekSales: 48000,
    weekendDelta: 2,
    rating: 4.5,
    staffStrength: 6,
  },
  {
    id: "ahmedabad-cg-road",
    name: "Ahmedabad CG Road",
    city: "Ahmedabad",
    state: "Gujarat",
    manager: "Neha Joshi",
    managerInitials: "NJ",
    managerContact: "neha.joshi@chain.example",
    openedYear: 2020,
    status: "healthy",
    todaySales: 46000,
    targetSales: 50000,
    yesterdaySales: 49000,
    sameDayLastWeekSales: 47000,
    weekendDelta: -1,
    rating: 4.4,
    staffStrength: 6,
  },
  {
    id: "surat-adajan",
    name: "Surat Adajan",
    city: "Surat",
    state: "Gujarat",
    manager: "Kiran Mehta",
    managerInitials: "KM",
    managerContact: "kiran.mehta@chain.example",
    openedYear: 2022,
    status: "healthy",
    todaySales: 44000,
    targetSales: 42000,
    yesterdaySales: 41000,
    sameDayLastWeekSales: 42000,
    weekendDelta: 3,
    rating: 4.6,
    staffStrength: 5,
  },
  {
    id: "surat-vesu",
    name: "Surat Vesu",
    city: "Surat",
    state: "Gujarat",
    manager: "Rohit Kapadia",
    managerInitials: "RK",
    managerContact: "rohit.kapadia@chain.example",
    openedYear: 2023,
    status: "healthy",
    todaySales: 39000,
    targetSales: 38000,
    yesterdaySales: 37000,
    sameDayLastWeekSales: 38000,
    weekendDelta: 1,
    rating: 4.5,
    staffStrength: 5,
  },
  {
    id: "vadodara-alkapuri",
    name: "Vadodara Alkapuri",
    city: "Vadodara",
    state: "Gujarat",
    manager: "Mehul Desai",
    managerInitials: "MD",
    managerContact: "mehul.desai@chain.example",
    openedYear: 2021,
    status: "watch",
    todaySales: 36000,
    targetSales: 42000,
    yesterdaySales: 38000,
    sameDayLastWeekSales: 38000,
    weekendDelta: -2,
    rating: 4.2,
    staffStrength: 5,
    flag: "Refund rate trending up",
  },
  {
    id: "rajkot-race-course",
    name: "Rajkot Race Course",
    city: "Rajkot",
    state: "Gujarat",
    manager: "Hetal Vyas",
    managerInitials: "HV",
    managerContact: "hetal.vyas@chain.example",
    openedYear: 2022,
    status: "healthy",
    todaySales: 41000,
    targetSales: 40000,
    yesterdaySales: 40000,
    sameDayLastWeekSales: 40000,
    weekendDelta: 0,
    rating: 4.5,
    staffStrength: 5,
  },
  {
    id: "pune-kothrud",
    name: "Pune Kothrud",
    city: "Pune",
    state: "Maharashtra",
    manager: "Sneha Iyer",
    managerInitials: "SI",
    managerContact: "sneha.iyer@chain.example",
    openedYear: 2022,
    status: "watch",
    todaySales: 38000,
    targetSales: 44000,
    yesterdaySales: 40000,
    sameDayLastWeekSales: 40000,
    weekendDelta: -3,
    rating: 4.1,
    staffStrength: 5,
    flag: "Cold food complaints · 41-min SLA",
  },
  {
    id: "pune-baner",
    name: "Pune Baner",
    city: "Pune",
    state: "Maharashtra",
    manager: "Arjun Deshmukh",
    managerInitials: "AD",
    managerContact: "arjun.deshmukh@chain.example",
    openedYear: 2023,
    status: "healthy",
    todaySales: 47000,
    targetSales: 45000,
    yesterdaySales: 44000,
    sameDayLastWeekSales: 45000,
    weekendDelta: 1,
    rating: 4.5,
    staffStrength: 5,
  },
  {
    id: "mumbai-andheri",
    name: "Mumbai Andheri",
    city: "Mumbai",
    state: "Maharashtra",
    manager: "Karan Singh",
    managerInitials: "KS",
    managerContact: "karan.singh@chain.example",
    openedYear: 2020,
    status: "healthy",
    todaySales: 58000,
    targetSales: 55000,
    yesterdaySales: 53000,
    sameDayLastWeekSales: 54000,
    weekendDelta: 2,
    rating: 4.6,
    staffStrength: 7,
  },
  {
    id: "mumbai-bandra",
    name: "Mumbai Bandra",
    city: "Mumbai",
    state: "Maharashtra",
    manager: "Devika Rao",
    managerInitials: "DR",
    managerContact: "devika.rao@chain.example",
    openedYear: 2021,
    status: "healthy",
    todaySales: 53000,
    targetSales: 52000,
    yesterdaySales: 50000,
    sameDayLastWeekSales: 51000,
    weekendDelta: 1,
    rating: 4.7,
    staffStrength: 6,
  },
  {
    id: "nashik-college-road",
    name: "Nashik College Road",
    city: "Nashik",
    state: "Maharashtra",
    manager: "Ravi Pawar",
    managerInitials: "RP",
    managerContact: "ravi.pawar@chain.example",
    openedYear: 2023,
    status: "healthy",
    todaySales: 35000,
    targetSales: 36000,
    yesterdaySales: 34000,
    sameDayLastWeekSales: 34000,
    weekendDelta: 0,
    rating: 4.4,
    staffStrength: 4,
  },
];

export const totalToday = OUTLETS.reduce((sum, o) => sum + o.todaySales, 0);
export const totalTarget = OUTLETS.reduce((sum, o) => sum + o.targetSales, 0);
export const totalYesterday = OUTLETS.reduce((sum, o) => sum + o.yesterdaySales, 0);
export const totalSameDayLastWeek = OUTLETS.reduce(
  (sum, o) => sum + o.sameDayLastWeekSales,
  0
);

export function outletsByStatus(status: OutletStatus) {
  return OUTLETS.filter((o) => o.status === status);
}

export function getOutlet(id: string) {
  return OUTLETS.find((o) => o.id === id);
}
