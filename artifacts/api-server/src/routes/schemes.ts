import { Router } from "express";
import { GetSchemesQueryParams } from "@workspace/api-zod";

const router = Router();

const schemes = [
  {
    id: 1,
    name: "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
    description: "India's flagship health insurance scheme providing free health coverage of up to 5 lakh per year for secondary and tertiary care hospitalization.",
    eligibility: "Bottom 40% of India's population based on SECC 2011 data. No upper age limit. No family size limit.",
    benefits: "Coverage up to Rs 5 lakh per family per year. Covers 1,949 medical procedures. Cashless treatment at empanelled hospitals.",
    category: "National Health Insurance",
    min_age: 0,
    max_age: 100,
    income_category: "below_1l",
    apply_link: "https://pmjay.gov.in",
  },
  {
    id: 2,
    name: "Employees' State Insurance (ESI) Scheme",
    description: "A social security and health insurance scheme for Indian workers. Provides complete medical care and cash benefits during sickness.",
    eligibility: "Employees earning up to Rs 21,000/month in eligible establishments. Permanent, temporary, and contract employees covered.",
    benefits: "Full medical care for insured persons and families. Sickness benefit at 70% of daily wages. Maternity benefit for 26 weeks.",
    category: "Employee Health Insurance",
    min_age: 18,
    max_age: 60,
    income_category: "1l_5l",
    apply_link: "https://esic.gov.in",
  },
  {
    id: 3,
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    description: "Accident insurance scheme providing coverage for accidental death and disability at a nominal premium of Rs 20 per year.",
    eligibility: "Age 18-70. Must have a bank account. Auto-debit consent required.",
    benefits: "Rs 2 lakh coverage for accidental death and permanent total disability. Rs 1 lakh for permanent partial disability.",
    category: "Accident Insurance",
    min_age: 18,
    max_age: 70,
    income_category: "below_1l",
    apply_link: "https://jansuraksha.gov.in",
  },
  {
    id: 4,
    name: "Rashtriya Swasthya Bima Yojana (RSBY)",
    description: "Health insurance scheme for below-poverty-line families providing smart card based cashless insurance coverage.",
    eligibility: "BPL families. Must be enrolled in BPL database. Entire family covered (up to 5 members).",
    benefits: "Hospitalization coverage up to Rs 30,000 per family per year. Cashless treatment. Pre-existing diseases covered from day one.",
    category: "BPL Health Insurance",
    min_age: 0,
    max_age: 100,
    income_category: "below_1l",
    apply_link: "https://rsby.gov.in",
  },
  {
    id: 5,
    name: "Central Government Health Scheme (CGHS)",
    description: "Comprehensive health care for Central Government employees and pensioners across India through wellness centres.",
    eligibility: "Central Government employees, pensioners, and their dependents. CGHS card required.",
    benefits: "OPD treatment at wellness centres. Reimbursement for specialist consultations. Cashless treatment at empanelled hospitals.",
    category: "Government Employee Health",
    min_age: 0,
    max_age: 100,
    income_category: "1l_5l",
    apply_link: "https://cghs.gov.in",
  },
  {
    id: 6,
    name: "Aam Aadmi Bima Yojana (AABY)",
    description: "Life and disability cover for rural landless households along with scholarship benefits for children.",
    eligibility: "Head of BPL/marginally above BPL household. Age 18-59. Rural landless household.",
    benefits: "Rs 30,000 natural death. Rs 75,000 accidental death/total disability. Rs 37,500 partial disability. Scholarship for up to 2 children.",
    category: "Rural Health & Life Insurance",
    min_age: 18,
    max_age: 59,
    income_category: "below_1l",
    apply_link: "https://licindia.in",
  },
  {
    id: 7,
    name: "Janani Suraksha Yojana (JSY)",
    description: "Safe motherhood intervention scheme promoting institutional delivery among pregnant women in below-poverty-line households.",
    eligibility: "BPL pregnant women. No age limit. All live births in empanelled health facilities.",
    benefits: "Cash assistance of Rs 1,400 for rural areas and Rs 1,000 for urban areas for institutional delivery. Incentive for ASHA workers.",
    category: "Maternal Health",
    min_age: 18,
    max_age: 50,
    income_category: "below_1l",
    apply_link: "https://nhm.gov.in",
  },
  {
    id: 8,
    name: "Telangana State Government Health Scheme (EHS)",
    description: "Comprehensive health coverage for all state government employees and pensioners in Telangana with cashless treatment.",
    eligibility: "Telangana State Government employees and pensioners and their dependents.",
    benefits: "Cashless treatment up to Rs 2 lakh per year. Coverage at 220+ network hospitals. Major surgery and critical illness covered.",
    category: "State Health Scheme",
    min_age: 0,
    max_age: 100,
    income_category: "1l_5l",
    apply_link: "https://ehs.telangana.gov.in",
  },
];

router.get("/schemes", async (req, res): Promise<void> => {
  const parseResult = GetSchemesQueryParams.safeParse(req.query);
  const params = parseResult.success ? parseResult.data : {};

  let filtered = [...schemes];

  if (params.age != null) {
    const age = Number(params.age);
    filtered = filtered.filter(s => age >= s.min_age && age <= s.max_age);
  }

  if (params.income != null) {
    const incomeOrder: Record<string, number> = { below_1l: 0, "1l_5l": 1, above_5l: 2 };
    const userIncome = incomeOrder[params.income] ?? 2;
    filtered = filtered.filter(s => {
      const schemeIncome = incomeOrder[s.income_category] ?? 0;
      return userIncome <= schemeIncome;
    });
  }

  res.json({ schemes: filtered, total: filtered.length });
});

export default router;
