const INITIAL_SOCIETY_INFO = {
  id: "soc-emerald-greens",
  name: "Emerald Greens Heights Cooperative Housing Society",
  registrationNumber: "CHS/MAH/BOM/W-4192/2018",
  address: "Plot 42, Palm Avenue, Sector 18",
  city: "Bengaluru, Karnataka",
  pincode: "560103",
  totalUnits: 120,
  financialYear: "FY 2025-26",
  establishedYear: 2018,
  presidentName: "Col. Sanjeev Deshmukh (Retd.)",
  secretaryName: "Ananya Roy",
  treasurerName: "Ravi Sharma",
  internalAuditorName: "M. K. Joshi & Associates, CA",
  maintenancePerSqFt: 3.2,
  defaultDueDayOfMonth: 10,
  lateFeePerMonth: 250
};
const INITIAL_INCOME_CATEGORIES = [
  { id: "inc-cat-1", name: "Maintenance Fee", description: "Monthly square-foot based resident maintenance assessment" },
  { id: "inc-cat-2", name: "Sinking Fund Contribution", description: "Statutory reserve contribution for structural upkeep" },
  { id: "inc-cat-3", name: "Late Payment Penalty", description: "Penalty levied for dues paid after the 10th of the month" },
  { id: "inc-cat-4", name: "Clubhouse Booking", description: "Community hall & guest suite reservation fees" },
  { id: "inc-cat-5", name: "Visitor Parking Fee", description: "Overnight basement visitor parking collections" },
  { id: "inc-cat-6", name: "Move-in / Move-out Charge", description: "Elevator padding and common corridor usage fee" },
  { id: "inc-cat-7", name: "Bank FD Interest", description: "Quarterly interest earned on society fixed deposits" },
  { id: "inc-cat-8", name: "Vendor Stall Fee", description: "Weekend organic market & pop-up stall rentals" },
  { id: "inc-cat-9", name: "Donation & Miscellaneous", description: "Voluntary resident donations and misc receipts" }
];
const INITIAL_BANK_ACCOUNTS = [
  {
    id: "bank-1",
    bankName: "HDFC Bank - Current Operating A/C",
    accountType: "OPERATING",
    accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20224921",
    ifscCode: "HDFC0001824",
    branch: "Outer Ring Road, Bellandur",
    currentBalance: 1845200,
    interestRate: "3.5% p.a."
  },
  {
    id: "bank-2",
    bankName: "State Bank of India - Reserve & Sinking FD",
    accountType: "RESERVE_FD",
    accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20228810",
    ifscCode: "SBIN0040521",
    branch: "Indiranagar Main Branch",
    currentBalance: 35e5,
    interestRate: "7.15% p.a.",
    maturityDate: "2027-03-31"
  },
  {
    id: "bank-3",
    bankName: "ICICI Bank - Emergency Contingency A/C",
    accountType: "EMERGENCY",
    accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20223105",
    ifscCode: "ICIC0000299",
    branch: "HSR Layout Sector 2",
    currentBalance: 105e4,
    interestRate: "6.8% p.a."
  }
];
const INITIAL_BUDGET_CATEGORIES = [
  {
    id: "cat-1",
    name: "Security Services",
    allocatedAnnualBudget: 156e4,
    monthlyAverageBudget: 13e4,
    spentToDate: 143e4,
    description: "24/7 Security guard deployment (10 guards + 1 supervisor) with biometric verification."
  },
  {
    id: "cat-2",
    name: "Cleaning & Housekeeping",
    allocatedAnnualBudget: 96e4,
    monthlyAverageBudget: 8e4,
    spentToDate: 875e3,
    description: "Daily common area sanitization, corridor sweeping, garbage sorting & disposal."
  },
  {
    id: "cat-3",
    name: "Electricity & Common Utilities",
    allocatedAnnualBudget: 12e5,
    monthlyAverageBudget: 1e5,
    spentToDate: 1084200,
    description: "Common lighting, pump houses, basement ventilation, EV common points & street lights."
  },
  {
    id: "cat-4",
    name: "Water Supply & STP Operation",
    allocatedAnnualBudget: 6e5,
    monthlyAverageBudget: 5e4,
    spentToDate: 532e3,
    description: "BWSSB water connection, RO plant filters, sewage treatment plant dosing chemicals."
  },
  {
    id: "cat-5",
    name: "Lift Maintenance & AMC",
    allocatedAnnualBudget: 54e4,
    monthlyAverageBudget: 45e3,
    spentToDate: 495e3,
    description: "Schindler 8 high-speed elevator comprehensive AMC & ARD battery replacements."
  },
  {
    id: "cat-6",
    name: "Repairs & Civil Works",
    allocatedAnnualBudget: 42e4,
    monthlyAverageBudget: 35e3,
    spentToDate: 345e3,
    description: "Plumbing leak fixes, clubhouse tile repairs, swimming pool pump overhaul."
  },
  {
    id: "cat-7",
    name: "Gardening & Landscaping",
    allocatedAnnualBudget: 3e5,
    monthlyAverageBudget: 25e3,
    spentToDate: 268e3,
    description: "Landscape contractor, lawn mowing, seasonal flower plantation, compost fertilizers."
  },
  {
    id: "cat-8",
    name: "Generator Fuel & Maintenance",
    allocatedAnnualBudget: 36e4,
    monthlyAverageBudget: 3e4,
    spentToDate: 312e3,
    description: "Kirloskar 250kVA diesel generator fuel top-up & quarterly mechanical checkup."
  },
  {
    id: "cat-9",
    name: "Administrative & Audit Fees",
    allocatedAnnualBudget: 24e4,
    monthlyAverageBudget: 2e4,
    spentToDate: 215e3,
    description: "Statutory auditor honorarium, legal counsel, MyGate/Accounting portal subscription."
  },
  {
    id: "cat-10",
    name: "Fire Safety & Insurance",
    allocatedAnnualBudget: 18e4,
    monthlyAverageBudget: 15e3,
    spentToDate: 172e3,
    description: "Annual building insurance policy & quarterly fire hydrant pressure testing."
  },
  {
    id: "cat-11",
    name: "Festival & Social Events",
    allocatedAnnualBudget: 2e5,
    monthlyAverageBudget: 16667,
    spentToDate: 188e3,
    description: "Diwali, Independence Day, Holi, and Annual General Body Meeting arrangements."
  },
  {
    id: "cat-12",
    name: "Reserve Fund Transfer",
    allocatedAnnualBudget: 84e4,
    monthlyAverageBudget: 7e4,
    spentToDate: 77e4,
    description: "Mandatory statutory allocation of 15% maintenance collection to Sinking Reserve FD."
  }
];
function generateFlats() {
  const towers = ["A", "B", "C", "D"];
  const firstNames = ["Arjun", "Priya", "Rohan", "Sneha", "Vikram", "Meera", "Aditya", "Pooja", "Deepak", "Ananya", "Rahul", "Sunita", "Kiran", "Naveen", "Swati", "Manish", "Neha", "Sanjay", "Geeta", "Alok", "Tanvi", "Abhishek", "Kavita", "Gaurav", "Shilpa", "Vikas", "Rashmi", "Harish", "Preeti", "Kunal"];
  const lastNames = ["Nair", "Sharma", "Patel", "Iyer", "Reddy", "Verma", "Kulkarni", "Bose", "Menon", "Joshi", "Gupta", "Mehta", "Rao", "Choudhury", "Deshmukh", "Saxena", "Kapoor", "Singh", "Pillai", "Acharya"];
  const flats = [];
  let index = 0;
  for (const tower of towers) {
    for (let floor = 1; floor <= 8; floor++) {
      const unitsOnFloor = floor === 8 ? 2 : 4;
      for (let unit = 1; unit <= unitsOnFloor; unit++) {
        if (flats.length >= 120) break;
        const flatNum = `${tower}-${floor}0${unit}`;
        const isPenthouse = floor === 8;
        const is3BHK = !isPenthouse && unit % 2 === 0;
        const unitType = isPenthouse ? "4BHK" : is3BHK ? "3BHK" : "2BHK";
        const sqFt = isPenthouse ? 2200 : is3BHK ? 1480 : 1120;
        const monthlyMaintenance = Math.round(sqFt * 3.2);
        let paymentStatus = "PAID";
        let outstandingDues = 0;
        let lastPaymentDate = "2026-03-05";
        let advanceBalance = 0;
        if (flatNum === "A-402") {
          paymentStatus = "PAID";
          outstandingDues = 0;
          lastPaymentDate = "2026-03-02";
        } else if (flatNum === "B-105" || flatNum === "B-102") {
          paymentStatus = "OVERDUE";
          outstandingDues = monthlyMaintenance * 2 + 500;
          lastPaymentDate = "2026-01-08";
        } else if (flatNum === "C-301") {
          paymentStatus = "PENDING";
          outstandingDues = monthlyMaintenance;
          lastPaymentDate = "2026-02-09";
        } else if (flatNum === "D-502") {
          paymentStatus = "PARTIAL";
          outstandingDues = Math.round(monthlyMaintenance * 0.4);
          lastPaymentDate = "2026-03-08";
        } else if (index % 11 === 0) {
          paymentStatus = "PENDING";
          outstandingDues = monthlyMaintenance;
          lastPaymentDate = "2026-02-10";
        } else if (index % 23 === 0) {
          paymentStatus = "OVERDUE";
          outstandingDues = monthlyMaintenance * 2 + 500;
          lastPaymentDate = "2026-01-14";
        } else if (index % 7 === 0) {
          advanceBalance = monthlyMaintenance;
        }
        const fname = firstNames[index % firstNames.length];
        const lname = lastNames[index * 3 % lastNames.length];
        const ownerName = `${fname} ${lname}`;
        flats.push({
          id: `res-${flatNum}`,
          flatNumber: flatNum,
          tower,
          floor,
          unitType,
          sqFt,
          ownerName,
          tenantName: index % 4 === 1 ? `${firstNames[(index + 7) % firstNames.length]} ${lastNames[(index + 5) % lastNames.length]}` : void 0,
          email: `${fname.toLowerCase()}.${lname.toLowerCase()}@society-resident.in`,
          phone: `+91 98${(4e7 + index * 4921).toString().slice(0, 8)}`,
          monthlyMaintenance,
          paymentStatus,
          outstandingDues,
          lastPaymentDate,
          advanceBalance
        });
        index++;
      }
    }
  }
  return flats;
}
const INITIAL_RESIDENTS = generateFlats();
const INITIAL_INCOME_RECORDS = [
  {
    id: "inc-1001",
    receiptNumber: "EGH-RCP-2026-0312",
    source: "Maintenance Fee",
    flatNumber: "A-402",
    residentName: "Priya Nair",
    amount: 4736,
    baseAmount: 4736,
    lateFee: 0,
    paymentMode: "UPI",
    transactionRef: "UPI/607218942104/HDFC",
    paymentDate: "2026-03-02",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Auto-Gateway / UPI",
    remarks: "March 2026 Monthly Maintenance & Sinking Fund"
  },
  {
    id: "inc-1002",
    receiptNumber: "EGH-RCP-2026-0313",
    source: "Maintenance Fee",
    flatNumber: "A-101",
    residentName: "Arjun Nair",
    amount: 3584,
    baseAmount: 3584,
    lateFee: 0,
    paymentMode: "NEFT",
    transactionRef: "NEFT/CITI/99410284",
    paymentDate: "2026-03-03",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ravi Sharma (Treasurer)",
    remarks: "Online transfer received directly to HDFC operating account"
  },
  {
    id: "inc-1003",
    receiptNumber: "EGH-RCP-2026-0314",
    source: "Clubhouse Booking",
    flatNumber: "C-602",
    residentName: "Tanvi Joshi",
    amount: 8500,
    baseAmount: 8500,
    lateFee: 0,
    paymentMode: "UPI",
    transactionRef: "UPI/607310491823/GPay",
    paymentDate: "2026-03-04",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ananya Roy (Secretary)",
    remarks: "Clubhouse Party Hall booking for Birthday Event (Non-refundable rental + sanitization deposit)"
  },
  {
    id: "inc-1004",
    receiptNumber: "EGH-RCP-2026-0315",
    source: "Maintenance Fee",
    flatNumber: "B-201",
    residentName: "Deepak Reddy",
    amount: 3834,
    baseAmount: 3584,
    lateFee: 250,
    paymentMode: "IMPS",
    transactionRef: "IMPS/607419823014/SBI",
    paymentDate: "2026-03-12",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ravi Sharma (Treasurer)",
    remarks: "Paid post due date; standard \u20B9250 society late penalty levied"
  },
  {
    id: "inc-1005",
    receiptNumber: "EGH-RCP-2026-0316",
    source: "Bank FD Interest",
    amount: 62560,
    baseAmount: 62560,
    lateFee: 0,
    paymentMode: "NEFT",
    transactionRef: "INT/SBIN/Q4-CR-8810",
    paymentDate: "2026-03-15",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ravi Sharma (Treasurer)",
    remarks: "SBI Sinking Fund Fixed Deposit quarterly compounding interest credited directly"
  },
  {
    id: "inc-1006",
    receiptNumber: "EGH-RCP-2026-0317",
    source: "Vendor Stall Fee",
    amount: 12e3,
    baseAmount: 12e3,
    lateFee: 0,
    paymentMode: "UPI",
    transactionRef: "UPI/607590123841/Paytm",
    paymentDate: "2026-03-18",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ravi Sharma (Treasurer)",
    remarks: "Organic Farmers Market Sunday pop-up stall collection (4 vendor tables @ \u20B93,000)"
  },
  {
    id: "inc-1007",
    receiptNumber: "EGH-RCP-2026-0318",
    source: "Move-in / Move-out Charge",
    flatNumber: "D-304",
    residentName: "Preeti Pillai",
    amount: 5e3,
    baseAmount: 5e3,
    lateFee: 0,
    paymentMode: "Cheque",
    transactionRef: "CHQ/401928/KOTAK",
    paymentDate: "2026-03-20",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Ravi Sharma (Treasurer)",
    remarks: "Elevator protective padding and common corridor wear-and-tear moving fee"
  },
  {
    id: "inc-1008",
    receiptNumber: "EGH-RCP-2026-0319",
    source: "Visitor Parking Fee",
    amount: 4500,
    baseAmount: 4500,
    lateFee: 0,
    paymentMode: "UPI",
    transactionRef: "UPI/FASTAG/607612/ICICI",
    paymentDate: "2026-03-22",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Auto-Gateway / Boom Barrier",
    remarks: "Basement overnight visitor parking collection batch"
  },
  {
    id: "inc-1009",
    receiptNumber: "EGH-RCP-2026-0320",
    source: "Maintenance Fee",
    flatNumber: "A-801",
    residentName: "Kunal Acharya",
    amount: 7040,
    baseAmount: 7040,
    lateFee: 0,
    paymentMode: "Credit Card",
    transactionRef: "CC/RAZORPAY/481920",
    paymentDate: "2026-03-05",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Auto-Gateway",
    remarks: "Tower A Penthouse 4BHK Maintenance payment"
  },
  {
    id: "inc-1010",
    receiptNumber: "EGH-RCP-2026-0321",
    source: "Maintenance Fee",
    flatNumber: "C-402",
    residentName: "Vikas Verma",
    amount: 4736,
    baseAmount: 4736,
    lateFee: 0,
    paymentMode: "UPI",
    transactionRef: "UPI/607812904321/Axis",
    paymentDate: "2026-03-08",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    recordedBy: "Auto-Gateway",
    remarks: "Tower C 3BHK Maintenance March 2026"
  }
];
const INITIAL_EXPENSE_RECORDS = [
  {
    id: "exp-2001",
    voucherNumber: "EGH-EXP-2026-0181",
    category: "Security Services",
    vendorName: "Apex Perimeter Security Solutions Pvt Ltd",
    vendorContact: "+91 99801 44210 \xB7 billing@apexsecurity.in",
    invoiceNumber: "APEX/25-26/0894",
    amount: 132e3,
    paymentDate: "2026-03-05",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00291048102",
    approvedBy: "Col. Sanjeev Deshmukh & Ravi Sharma",
    status: "APPROVED",
    budgetAllocationCategory: "Security Services",
    remarks: "Monthly guard deployment for 10 security guards (3 shifts) + 1 head supervisor with patrol monitoring.",
    invoiceDetails: {
      invoiceNumber: "APEX/25-26/0894",
      vendorName: "Apex Perimeter Security Solutions Pvt Ltd",
      vendorGst: "29AABCA9102K1Z8",
      vendorAddress: "14/B, Commercial Plaza, Bellandur Ring Road, Bengaluru 560103",
      invoiceDate: "2026-02-28",
      dueDate: "2026-03-07",
      items: [
        { description: "Security Guards (Unarmed) - 10 Personnel \xD7 30 Days", quantity: 10, unitPrice: 11e3, total: 11e4 },
        { description: "Day/Night Shift Field Supervisor - 1 Personnel", quantity: 1, unitPrice: 15e3, total: 15e3 },
        { description: "Patrol Wand RFID Tag Monitoring Service", quantity: 1, unitPrice: 2e3, total: 2e3 },
        { description: "CGST 2.5% + SGST 2.5% on Manpower Services", quantity: 1, unitPrice: 5e3, total: 5e3 }
      ],
      subtotal: 127e3,
      taxAmount: 5e3,
      grandTotal: 132e3,
      verifiedBy: "Internal Audit: Verified attendance muster biometric logs."
    }
  },
  {
    id: "exp-2002",
    voucherNumber: "EGH-EXP-2026-0182",
    category: "Electricity & Common Utilities",
    vendorName: "BESCOM (Bangalore Electricity Supply Company Ltd)",
    vendorContact: "1912 \xB7 customercare@bescom.co.in",
    invoiceNumber: "BESCOM-LT2-4819204",
    amount: 98450,
    paymentDate: "2026-03-09",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00291940129",
    approvedBy: "Ravi Sharma (Treasurer)",
    status: "APPROVED",
    budgetAllocationCategory: "Electricity & Common Utilities",
    remarks: "Common meter RR No. 4BLD-89104: Lift pumps, basement ventilation, STP motor and compound street lighting.",
    invoiceDetails: {
      invoiceNumber: "BESCOM-LT2-4819204",
      vendorName: "Bangalore Electricity Supply Company Ltd",
      vendorGst: "29AACCB1948F1Z2",
      vendorAddress: "BESCOM Sub-division, Bellandur, Bengaluru 560103",
      invoiceDate: "2026-03-03",
      dueDate: "2026-03-15",
      items: [
        { description: "Power Consumption (12,480 units @ \u20B97.20/unit)", quantity: 12480, unitPrice: 7.2, total: 89856 },
        { description: "Fixed Demand Charges (65 kVA Contract Demand)", quantity: 65, unitPrice: 110, total: 7150 },
        { description: "Fuel Cost Adjustment (FAC) & Electricity Duty", quantity: 1, unitPrice: 1444, total: 1444 }
      ],
      subtotal: 97006,
      taxAmount: 1444,
      grandTotal: 98450,
      verifiedBy: "Ravi Sharma: Meter reading matched with substation sub-meter logs."
    }
  },
  {
    id: "exp-2003",
    voucherNumber: "EGH-EXP-2026-0183",
    category: "Cleaning & Housekeeping",
    vendorName: "UrbanClean Facility Management Services",
    vendorContact: "+91 97412 88102 \xB7 accounts@urbanclean.org",
    invoiceNumber: "UC/INV/2026/0309",
    amount: 78500,
    paymentDate: "2026-03-07",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00292847192",
    approvedBy: "Ananya Roy (Secretary)",
    status: "APPROVED",
    budgetAllocationCategory: "Cleaning & Housekeeping",
    remarks: "6 housekeeping staff for daily corridor moping, staircases, lift car sanitation, and wet/dry segregated garbage collection.",
    invoiceDetails: {
      invoiceNumber: "UC/INV/2026/0309",
      vendorName: "UrbanClean Facility Management Services",
      vendorGst: "29AABFU7710R1ZP",
      vendorAddress: "Plot 88, 2nd Floor, HSR Layout Sector 4, Bengaluru 560102",
      invoiceDate: "2026-03-01",
      dueDate: "2026-03-10",
      items: [
        { description: "Housekeeping Staff Manpower - 6 Personnel", quantity: 6, unitPrice: 10500, total: 63e3 },
        { description: "Eco-Friendly Cleaning Consumables, Disinfectants & Bins", quantity: 1, unitPrice: 8500, total: 8500 },
        { description: "Wet Waste Composting Machine Maintenance", quantity: 1, unitPrice: 3500, total: 3500 },
        { description: "GST @ 4.8%", quantity: 1, unitPrice: 3500, total: 3500 }
      ],
      subtotal: 75e3,
      taxAmount: 3500,
      grandTotal: 78500,
      verifiedBy: "Ananya Roy: Housekeeper attendance register checked and signed."
    }
  },
  {
    id: "exp-2004",
    voucherNumber: "EGH-EXP-2026-0184",
    category: "Lift Maintenance & AMC",
    vendorName: "Schindler India Pvt Ltd",
    vendorContact: "+91 80 6620 4000 \xB7 amc.south@schindler.com",
    invoiceNumber: "SCH/AMC/Q4-8841",
    amount: 45e3,
    paymentDate: "2026-03-10",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00293819201",
    approvedBy: "Col. Sanjeev Deshmukh & Ravi Sharma",
    status: "APPROVED",
    budgetAllocationCategory: "Lift Maintenance & AMC",
    remarks: "Comprehensive Annual Maintenance Contract for 8 elevators across Towers A, B, C & D (Q4 Billing).",
    invoiceDetails: {
      invoiceNumber: "SCH/AMC/Q4-8841",
      vendorName: "Schindler India Pvt Ltd",
      vendorGst: "29AAACS2849L1Z5",
      vendorAddress: "Schindler Tech Center, Whitefield Main Road, Bengaluru 560066",
      invoiceDate: "2026-03-02",
      dueDate: "2026-03-15",
      items: [
        { description: "Schindler 3300 IN Elevator AMC (8 Units \xD7 Monthly share)", quantity: 8, unitPrice: 4800, total: 38400 },
        { description: "Automatic Rescue Device (ARD) Battery Bank Testing", quantity: 1, unitPrice: 3e3, total: 3e3 },
        { description: "GST @ 9% CGST + 9% SGST on Maintenance Services", quantity: 1, unitPrice: 3600, total: 3600 }
      ],
      subtotal: 41400,
      taxAmount: 3600,
      grandTotal: 45e3,
      verifiedBy: "Auditor & Committee: Monthly service card signed by lift technician."
    }
  },
  {
    id: "exp-2005",
    voucherNumber: "EGH-EXP-2026-0185",
    category: "Water Supply & STP Operation",
    vendorName: "AquaPro Hydro Solutions & STP Care",
    vendorContact: "+91 98450 19283 \xB7 service@aquaprohydro.in",
    invoiceNumber: "AP/2026/03-118",
    amount: 48600,
    paymentDate: "2026-03-14",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00294719203",
    approvedBy: "Ravi Sharma (Treasurer)",
    status: "APPROVED",
    budgetAllocationCategory: "Water Supply & STP Operation",
    remarks: "120 KLD Sewage Treatment Plant monthly operations, aeration blower lubrication & tertiary water testing.",
    invoiceDetails: {
      invoiceNumber: "AP/2026/03-118",
      vendorName: "AquaPro Hydro Solutions & STP Care",
      vendorGst: "29AAGFA4910N1ZR",
      vendorAddress: "Survey 19, Bellandur Lake Road, Bengaluru 560103",
      invoiceDate: "2026-03-08",
      dueDate: "2026-03-20",
      items: [
        { description: "STP Plant Full-Time Operator (Day + Night supervision)", quantity: 1, unitPrice: 22e3, total: 22e3 },
        { description: "Alum, Chlorine dosing tablets & microbial culture", quantity: 1, unitPrice: 14e3, total: 14e3 },
        { description: "KSPCB Accredited Lab Treated Water Quality Testing Certificate", quantity: 1, unitPrice: 6500, total: 6500 },
        { description: "GST 18% on Maintenance Works", quantity: 1, unitPrice: 6100, total: 6100 }
      ],
      subtotal: 42500,
      taxAmount: 6100,
      grandTotal: 48600,
      verifiedBy: "Ravi Sharma: Water lab report verified conforming to KSPCB standards."
    }
  },
  {
    id: "exp-2006",
    voucherNumber: "EGH-EXP-2026-0186",
    category: "Repairs & Civil Works",
    vendorName: "Precision Engineering & Plumbing Works",
    vendorContact: "+91 94480 32190 \xB7 contact@precisionplumb.in",
    invoiceNumber: "PE/CIVIL/2026/044",
    amount: 28400,
    paymentDate: "2026-03-18",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "IMPS",
    transactionRef: "IMPS/HDFC/00295819024",
    approvedBy: "Ananya Roy & Ravi Sharma",
    status: "APPROVED",
    budgetAllocationCategory: "Repairs & Civil Works",
    remarks: "Replacement of damaged overhead tank check valve and basement main waterline CPVC valve manifold.",
    invoiceDetails: {
      invoiceNumber: "PE/CIVIL/2026/044",
      vendorName: "Precision Engineering & Plumbing Works",
      vendorGst: "29AAZFP8102J1ZX",
      vendorAddress: "Shop 4, Marathahalli Bridge Junction, Bengaluru 560037",
      invoiceDate: "2026-03-16",
      dueDate: "2026-03-22",
      items: [
        { description: "Cast Iron Heavy Duty Dual Plate Check Valve (100mm)", quantity: 2, unitPrice: 8500, total: 17e3 },
        { description: "CPVC Flanges, High Pressure Solvents & Pipe Fittings", quantity: 1, unitPrice: 6400, total: 6400 },
        { description: "Plumbing Labor & Pressure Testing Works", quantity: 1, unitPrice: 5e3, total: 5e3 }
      ],
      subtotal: 28400,
      taxAmount: 0,
      grandTotal: 28400,
      verifiedBy: "Ananya Roy: Pressure test verified, no seepage observed."
    }
  },
  {
    id: "exp-2007",
    voucherNumber: "EGH-EXP-2026-0187",
    category: "Gardening & Landscaping",
    vendorName: "GreenThumb Landscape Services",
    vendorContact: "+91 99002 18491 \xB7 info@greenthumb.co.in",
    invoiceNumber: "GT/MAR-26/012",
    amount: 24500,
    paymentDate: "2026-03-21",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00296718290",
    approvedBy: "Col. Sanjeev Deshmukh (President)",
    status: "APPROVED",
    budgetAllocationCategory: "Gardening & Landscaping",
    remarks: "Maintenance of 1.5-acre landscaped podium, lawn edging, organic manure application, and tree pruning.",
    invoiceDetails: {
      invoiceNumber: "GT/MAR-26/012",
      vendorName: "GreenThumb Landscape Services",
      vendorGst: "29AACCG9918E1ZK",
      vendorAddress: "Sarjapur Road, Near Bellandur Gate, Bengaluru 560103",
      invoiceDate: "2026-03-15",
      dueDate: "2026-03-25",
      items: [
        { description: "Gardener Deployment (2 Gardeners \xD7 30 days)", quantity: 2, unitPrice: 9500, total: 19e3 },
        { description: "Organic Vermicompost & Drip Irrigation replacement nozzles", quantity: 1, unitPrice: 4e3, total: 4e3 },
        { description: "Lawn Mower Fuel & Blade Sharpening", quantity: 1, unitPrice: 1500, total: 1500 }
      ],
      subtotal: 24500,
      taxAmount: 0,
      grandTotal: 24500,
      verifiedBy: "Sanjeev Deshmukh: Podium garden inspected."
    }
  },
  {
    id: "exp-2008",
    voucherNumber: "EGH-EXP-2026-0188",
    category: "Generator Fuel & Maintenance",
    vendorName: "Shree Krishna Petroleum Corporation",
    vendorContact: "+91 80 2521 9900 \xB7 sales@skpetroleum.in",
    invoiceNumber: "SKP/DSL/2026/891",
    amount: 29700,
    paymentDate: "2026-03-23",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "NEFT/HDFC/00297819204",
    approvedBy: "Ravi Sharma (Treasurer)",
    status: "APPROVED",
    budgetAllocationCategory: "Generator Fuel & Maintenance",
    remarks: "300 Litres high-speed diesel delivered for Kirloskar 250 kVA backup generator underground storage tank.",
    invoiceDetails: {
      invoiceNumber: "SKP/DSL/2026/891",
      vendorName: "Shree Krishna Petroleum Corporation",
      vendorGst: "29AABCS8819Q1ZP",
      vendorAddress: "HAL Airport Road, Kodihalli, Bengaluru 560008",
      invoiceDate: "2026-03-22",
      dueDate: "2026-03-24",
      items: [
        { description: "High Speed Diesel (HSD) - 300 Litres @ \u20B992.00/L", quantity: 300, unitPrice: 92, total: 27600 },
        { description: "Bowser Transport & Static Discharge Grounding Delivery Fee", quantity: 1, unitPrice: 2100, total: 2100 }
      ],
      subtotal: 29700,
      taxAmount: 0,
      grandTotal: 29700,
      verifiedBy: "DG Logbook Verified: Diesel dip-rod measure before & after delivery."
    }
  },
  {
    id: "exp-2009",
    voucherNumber: "EGH-EXP-2026-0189",
    category: "Fire Safety & Insurance",
    vendorName: "SafeGuard Fire & Safety Systems Pvt Ltd",
    vendorContact: "+91 80 4112 8890 \xB7 compliance@safeguardfire.in",
    invoiceNumber: "SGF/2026/03-412",
    amount: 34200,
    paymentDate: "2026-03-25",
    financialMonth: "2026-03",
    financialYear: "FY 2025-26",
    paymentMode: "NEFT",
    transactionRef: "PENDING-DISBURSAL",
    approvedBy: "Awaiting Committee Approval",
    status: "PENDING_APPROVAL",
    budgetAllocationCategory: "Fire Safety & Insurance",
    remarks: "Q4 fire hydrant pressure testing, 40 CO2 extinguisher refilling, and smoke detector calibration across Towers A-D.",
    invoiceDetails: {
      invoiceNumber: "SGF/2026/03-412",
      vendorName: "SafeGuard Fire & Safety Systems Pvt Ltd",
      vendorGst: "29AABCS4412P1Z3",
      vendorAddress: "18, Peenya Industrial Estate Phase 1, Bengaluru 560058",
      invoiceDate: "2026-03-24",
      dueDate: "2026-04-02",
      items: [
        { description: "ABC & CO2 Fire Extinguisher Refilling & Hydro-testing (40 Units)", quantity: 40, unitPrice: 480, total: 19200 },
        { description: "Fire Hydrant Pump Pressure & Sprinkler Calibration", quantity: 1, unitPrice: 9800, total: 9800 },
        { description: "GST 18% on Fire Safety Services", quantity: 1, unitPrice: 5200, total: 5200 }
      ],
      subtotal: 29e3,
      taxAmount: 5200,
      grandTotal: 34200,
      verifiedBy: "Pending Treasurer verification against fire NOC checklist."
    }
  }
];
const INITIAL_AUDIT_LOGS = [
  {
    id: "aud-901",
    timestamp: "2026-03-23 15:42:10",
    action: "CREATE_EXPENSE",
    operatorName: "Ravi Sharma",
    operatorRole: "TREASURER",
    targetReference: "EGH-EXP-2026-0188",
    details: "Logged \u20B929,700 DG Fuel invoice from Shree Krishna Petroleum Corp with bowser delivery slip verification."
  },
  {
    id: "aud-902",
    timestamp: "2026-03-22 11:20:04",
    action: "CREATE_INCOME",
    operatorName: "Ravi Sharma",
    operatorRole: "TREASURER",
    targetReference: "EGH-RCP-2026-0319",
    details: "Reconciled FASTag basement visitor parking collection batch \u20B94,500 into Operating HDFC A/C."
  },
  {
    id: "aud-903",
    timestamp: "2026-03-21 17:15:33",
    action: "APPROVE_EXPENSE",
    operatorName: "Col. Sanjeev Deshmukh",
    operatorRole: "ADMIN",
    targetReference: "EGH-EXP-2026-0187",
    details: "Approved GreenThumb Landscape voucher \u20B924,500 post podium garden inspection."
  },
  {
    id: "aud-904",
    timestamp: "2026-03-18 10:05:49",
    action: "SEND_REMINDER",
    operatorName: "Ravi Sharma",
    operatorRole: "TREASURER",
    targetReference: "B-105 & 4 other units",
    details: "Dispatched automated WhatsApp and Email dues reminders to 5 overdue units with accrued late fee calculations."
  },
  {
    id: "aud-905",
    timestamp: "2026-03-15 09:30:00",
    action: "CREATE_INCOME",
    operatorName: "Ravi Sharma",
    operatorRole: "TREASURER",
    targetReference: "EGH-RCP-2026-0316",
    details: "Recorded SBI Sinking Fund FD interest \u20B962,560 credited to reserve account."
  },
  {
    id: "aud-906",
    timestamp: "2026-03-10 14:10:22",
    action: "GENERATE_REPORT",
    operatorName: "M. K. Joshi (Auditor)",
    operatorRole: "ADMIN",
    targetReference: "AUDIT-REP-Q4-2026",
    details: "Generated and signed off Q4 interim financial review and trial balance sheet."
  }
];
const INITIAL_INQUIRIES = [
  {
    id: "inq-301",
    flatNumber: "A-402",
    residentName: "Priya Nair",
    subject: "Query regarding Elevator AMC Q4 billing breakdown",
    category: "EXPENSE_CLARIFICATION",
    message: "Hello Committee, I noticed the Schindler AMC invoice was billed for \u20B945,000 in March. Does this include the replacement of the backup ARD batteries across all 4 towers or will there be a separate invoice?",
    createdAt: "2026-03-11 10:20:00",
    status: "RESOLVED",
    response: "Hi Priya, Yes! As verified on line item #2 of Schindler invoice SCH/AMC/Q4-8841, the ARD battery testing and cell replacement is covered under the comprehensive agreement. No separate billing will occur.",
    respondedBy: "Ravi Sharma (Treasurer)",
    respondedAt: "2026-03-12 11:45:00"
  },
  {
    id: "inq-302",
    flatNumber: "B-105",
    residentName: "Vikram Patel",
    subject: "Request for waiver of late fee penalty for February",
    category: "DUES_DISCREPANCY",
    message: "I was traveling overseas between Feb 5 and Feb 25 without net banking access. I have paid the base dues. Kindly waive the \u20B9250 penalty as a one-time courtesy.",
    createdAt: "2026-03-14 16:30:00",
    status: "PENDING"
  },
  {
    id: "inq-303",
    flatNumber: "D-102",
    residentName: "Harish Saxena",
    subject: "Confirmation on Sinking Fund FD Interest re-investment",
    category: "AUDIT_QUESTION",
    message: "Can the treasurer confirm if the \u20B962,560 interest earned from SBI FD was re-invested into the principal or credited to the operational account?",
    createdAt: "2026-03-16 09:15:00",
    status: "RESOLVED",
    response: "Confirmed! As per Society Bye-Law 67(c), all interest earned from the Sinking Fund FD is automatically retained and compounded in the SBI Reserve account to maintain capital appreciation for long-term painting/elevator replacement.",
    respondedBy: "Ravi Sharma (Treasurer)",
    respondedAt: "2026-03-17 14:10:00"
  }
];
const INITIAL_REPORT_HISTORY = [
  {
    id: "rep-101",
    generatedAt: "2026-03-10 14:10:22",
    reportType: "QUARTERLY",
    periodLabel: "Q4 Interim Review (Jan\u2013Mar 2026)",
    generatedBy: "M. K. Joshi (Auditor)",
    format: "PDF / Print"
  },
  {
    id: "rep-102",
    generatedAt: "2026-03-01 11:05:14",
    reportType: "MONTHLY",
    periodLabel: "February 2026 Statement",
    generatedBy: "Ravi Sharma (TREASURER)",
    format: "Statement View"
  }
];
const INITIAL_EXPORT_HISTORY = [
  {
    id: "exp-hist-101",
    exportedAt: "2026-03-19 16:40:00",
    module: "Resident Ledger",
    format: "CSV",
    recordCount: 120,
    exportedBy: "Ravi Sharma"
  },
  {
    id: "exp-hist-102",
    exportedAt: "2026-03-05 09:50:12",
    module: "Expenses",
    format: "CSV",
    recordCount: 8,
    exportedBy: "Ananya Roy"
  }
];
const DEMO_USERS = [
  {
    id: "user-treasurer",
    name: "Ravi Sharma",
    role: "TREASURER",
    societyId: "soc-emerald-greens",
    email: "treasurer@emeraldgreens.org",
    phone: "+91 98450 11920"
  },
  {
    id: "user-admin",
    name: "Col. Sanjeev Deshmukh",
    role: "ADMIN",
    societyId: "soc-emerald-greens",
    email: "president@emeraldgreens.org",
    phone: "+91 98450 11001"
  },
  {
    id: "user-resident-1",
    name: "Priya Nair",
    role: "RESIDENT",
    societyId: "soc-emerald-greens",
    flatNumber: "A-402",
    email: "priya.nair@society-resident.in",
    phone: "+91 98400 14921"
  },
  {
    id: "user-resident-2",
    name: "Vikram Patel",
    role: "RESIDENT",
    societyId: "soc-emerald-greens",
    flatNumber: "B-105",
    email: "vikram.patel@society-resident.in",
    phone: "+91 98402 38410"
  }
];
const HISTORICAL_MONTHLY_DATA = [
  { month: "2025-04", shortMonth: "Apr 25", income: 512e3, expense: 432e3, surplus: 8e4, collectionRate: 94.2 },
  { month: "2025-05", shortMonth: "May 25", income: 524e3, expense: 445e3, surplus: 79e3, collectionRate: 95.8 },
  { month: "2025-06", shortMonth: "Jun 25", income: 518e3, expense: 458e3, surplus: 6e4, collectionRate: 93.5 },
  { month: "2025-07", shortMonth: "Jul 25", income: 531e3, expense: 462e3, surplus: 69e3, collectionRate: 96.1 },
  { month: "2025-08", shortMonth: "Aug 25", income: 52e4, expense: 471e3, surplus: 49e3, collectionRate: 94 },
  { month: "2025-09", shortMonth: "Sep 25", income: 529e3, expense: 449e3, surplus: 8e4, collectionRate: 95.2 },
  { month: "2025-10", shortMonth: "Oct 25", income: 545e3, expense: 489e3, surplus: 56e3, collectionRate: 97.4 },
  { month: "2025-11", shortMonth: "Nov 25", income: 522e3, expense: 438e3, surplus: 84e3, collectionRate: 94.8 },
  { month: "2025-12", shortMonth: "Dec 25", income: 528e3, expense: 465e3, surplus: 63e3, collectionRate: 95.5 },
  { month: "2026-01", shortMonth: "Jan 26", income: 535e3, expense: 452e3, surplus: 83e3, collectionRate: 96 },
  { month: "2026-02", shortMonth: "Feb 26", income: 519e3, expense: 441e3, surplus: 78e3, collectionRate: 93.8 },
  { month: "2026-03", shortMonth: "Mar 26", income: 538400, expense: 486650, surplus: 51750, collectionRate: 94.5 }
];
const SECOND_SOCIETY_SEED = {
  societyInfo: {
    id: "soc-silver-oak",
    name: "Silver Oak Residency Welfare Association",
    registrationNumber: "RWA/PUN/KTH/2020/1184",
    address: "Survey 18, Baner-Pashan Link Road",
    city: "Pune, Maharashtra",
    pincode: "411045",
    totalUnits: 48,
    financialYear: "FY 2025-26",
    establishedYear: 2020,
    presidentName: "Dr. Madhuri Kulkarni",
    secretaryName: "Nikhil Gokhale",
    treasurerName: "Suresh Bhosale",
    internalAuditorName: "Deshpande & Co., Chartered Accountants",
    maintenancePerSqFt: 2.8,
    defaultDueDayOfMonth: 10,
    lateFeePerMonth: 200
  },
  bankAccounts: [
    {
      id: "so-bank-1",
      bankName: "Axis Bank - Operating Current A/C",
      accountType: "OPERATING",
      accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20227741",
      ifscCode: "UTIB0001120",
      branch: "Baner Road, Pune",
      currentBalance: 842500,
      interestRate: "3.2% p.a."
    },
    {
      id: "so-bank-2",
      bankName: "Bank of Maharashtra - Reserve FD",
      accountType: "RESERVE_FD",
      accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20223309",
      ifscCode: "MAHB0000491",
      branch: "Aundh Branch, Pune",
      currentBalance: 165e4,
      interestRate: "7.0% p.a.",
      maturityDate: "2027-01-15"
    },
    {
      id: "so-bank-3",
      bankName: "Kotak Mahindra - Emergency Reserve",
      accountType: "EMERGENCY",
      accountNumberMasked: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u20229012",
      ifscCode: "KKBK0000721",
      branch: "Kothrud, Pune",
      currentBalance: 42e4,
      interestRate: "6.5% p.a."
    }
  ],
  budgetCategories: [
    { id: "so-cat-1", name: "Security Services", allocatedAnnualBudget: 72e4, monthlyAverageBudget: 6e4, spentToDate: 66e4, description: "4 round-the-clock gate guards with visitor intercom" },
    { id: "so-cat-2", name: "Cleaning & Housekeeping", allocatedAnnualBudget: 42e4, monthlyAverageBudget: 35e3, spentToDate: 382e3, description: "3 housekeeping staff and daily waste segregation" },
    { id: "so-cat-3", name: "Electricity & Common Utilities", allocatedAnnualBudget: 48e4, monthlyAverageBudget: 4e4, spentToDate: 439e3, description: "MSEDCL common meter for lifts, pumps, and basement" },
    { id: "so-cat-4", name: "Water Supply & STP Operation", allocatedAnnualBudget: 3e5, monthlyAverageBudget: 25e3, spentToDate: 271e3, description: "PMC water charges and STP maintenance" },
    { id: "so-cat-5", name: "Lift Maintenance & AMC", allocatedAnnualBudget: 24e4, monthlyAverageBudget: 2e4, spentToDate: 22e4, description: "OTIS 4-elevator annual maintenance contract" },
    { id: "so-cat-6", name: "Repairs & Civil Works", allocatedAnnualBudget: 18e4, monthlyAverageBudget: 15e3, spentToDate: 142e3, description: "General plumbing and waterproofing touch-ups" }
  ],
  residents: INITIAL_RESIDENTS.slice(0, 48).map((r, i) => ({
    ...r,
    id: `so-res-${i + 1}`,
    monthlyMaintenance: Math.round(r.sqFt * 2.8),
    outstandingDues: r.outstandingDues > 0 ? Math.round(r.sqFt * 2.8) : 0
  })),
  incomeRecords: [
    {
      id: "so-inc-1",
      receiptNumber: "SOR-RCP-2026-0101",
      source: "Maintenance Fee",
      flatNumber: "A-101",
      residentName: "Arjun Nair",
      amount: 3136,
      baseAmount: 3136,
      lateFee: 0,
      paymentMode: "UPI",
      transactionRef: "UPI/6072900112/AXIS",
      paymentDate: "2026-03-04",
      financialMonth: "2026-03",
      financialYear: "FY 2025-26",
      recordedBy: "Suresh Bhosale (Treasurer)",
      remarks: "March 2026 monthly maintenance"
    },
    {
      id: "so-inc-2",
      receiptNumber: "SOR-RCP-2026-0102",
      source: "Bank FD Interest",
      amount: 28875,
      baseAmount: 28875,
      lateFee: 0,
      paymentMode: "NEFT",
      transactionRef: "INT/MAHB/Q4-3309",
      paymentDate: "2026-03-15",
      financialMonth: "2026-03",
      financialYear: "FY 2025-26",
      recordedBy: "Suresh Bhosale (Treasurer)",
      remarks: "Quarterly Reserve FD interest credited"
    }
  ],
  expenseRecords: [
    {
      id: "so-exp-1",
      voucherNumber: "SOR-EXP-2026-0041",
      category: "Security Services",
      vendorName: "Sahyadri Guarding Services",
      vendorContact: "+91 98220 45190 \xB7 billing@sahyadriguard.in",
      invoiceNumber: "SGS/2026/03/09",
      amount: 59e3,
      paymentDate: "2026-03-06",
      financialMonth: "2026-03",
      financialYear: "FY 2025-26",
      paymentMode: "NEFT",
      transactionRef: "NEFT/AXIS/99102831",
      approvedBy: "Dr. Madhuri Kulkarni & Suresh Bhosale",
      status: "APPROVED",
      budgetAllocationCategory: "Security Services",
      remarks: "March 2026 security deployment (4 guards)",
      invoiceDetails: {
        invoiceNumber: "SGS/2026/03/09",
        vendorName: "Sahyadri Guarding Services",
        vendorGst: "27AAACS9912M1Z4",
        vendorAddress: "Paud Road, Kothrud, Pune 411038",
        invoiceDate: "2026-03-01",
        dueDate: "2026-03-10",
        items: [
          { description: "Gate Security Personnel (4 Guards \xD7 30 Days)", quantity: 4, unitPrice: 12500, total: 5e4 },
          { description: "GST 18%", quantity: 1, unitPrice: 9e3, total: 9e3 }
        ],
        subtotal: 5e4,
        taxAmount: 9e3,
        grandTotal: 59e3,
        verifiedBy: "Verified by Suresh Bhosale (Treasurer)"
      }
    }
  ]
};
export {
  DEMO_USERS,
  HISTORICAL_MONTHLY_DATA,
  INITIAL_AUDIT_LOGS,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_BUDGET_CATEGORIES,
  INITIAL_EXPENSE_RECORDS,
  INITIAL_EXPORT_HISTORY,
  INITIAL_INCOME_CATEGORIES,
  INITIAL_INCOME_RECORDS,
  INITIAL_INQUIRIES,
  INITIAL_REPORT_HISTORY,
  INITIAL_RESIDENTS,
  INITIAL_SOCIETY_INFO,
  SECOND_SOCIETY_SEED,
  generateFlats
};
