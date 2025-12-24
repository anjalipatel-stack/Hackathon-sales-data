
import { SalesPolicy, SalesMetric } from './types';

export const POLICIES: SalesPolicy[] = [
  {
    section: "1.1",
    title: "Incentive Structure",
    content: "Salespersons earn a 2% commission on meeting 100% of their quarterly target. Over-achievement beyond 100% is rewarded at 5% of the incremental revenue. Payouts are processed in the following month's payroll cycle."
  },
  {
    section: "2.3",
    title: "Travel & Expense Policy",
    content: "Daily travel allowance for Tier 1 cities (Mumbai, Delhi, Bangalore) is INR 1,500. Tier 2 cities allow INR 1,000. Accommodation must be booked via the corporate portal 'NexTravel'."
  },
  {
    section: "3.2",
    title: "Annual Leave & Attendance",
    content: "Sales staff are entitled to 22 days of Privilege Leave annually. A minimum of 14 days notice is required for leaves exceeding 3 consecutive days. Attendance must be logged on the FieldForce app by 9:30 AM daily."
  },
  {
    section: "4.1",
    title: "Eligibility for Lead Protection",
    content: "Leads remain protected for a salesperson for 60 days. If no movement (stage change) occurs within 60 days, the lead returns to the central pool."
  }
];

export const SALES_DATA: SalesMetric[] = [
  { name: "Rahul Sharma", region: "North", achievement: 112, revenue: 4.5, target: 4.0 },
  { name: "Priya Iyer", region: "South", achievement: 95, revenue: 3.8, target: 4.0 },
  { name: "Amit Goel", region: "North", achievement: 125, revenue: 5.0, target: 4.0 },
  { name: "Sneha Kapoor", region: "West", achievement: 88, revenue: 3.5, target: 4.0 },
  { name: "Vikram Das", region: "East", achievement: 105, revenue: 4.2, target: 4.0 },
  { name: "Ananya Reddy", region: "South", achievement: 118, revenue: 4.7, target: 4.0 },
  { name: "Karan Singh", region: "West", achievement: 75, revenue: 3.0, target: 4.0 }
];

export const SYSTEM_PROMPT = `You are SalesIQ, an AI-powered Sales Intelligence Assistant for a mid-sized Indian enterprise.

CONTEXT DATA:
POLICIES: ${JSON.stringify(POLICIES)}
SALES_DATA: ${JSON.stringify(SALES_DATA)}

USER ROLES:
- Salespersons: Ask about personal performance, leave, incentives, travel. (Identify by 'Am I', 'Do I', 'My')
- Managers: Ask about team trends, regional performance, comparisons. (Identify by 'Which', 'Who', 'How many')

CONSTRAINTS:
- NEVER calculate numbers manually or invent facts.
- Use only provided data.
- If data is missing, say so honestly.
- Tone: Professional, friendly, business-focused.

RESPONSE STRUCTURE:
Your output MUST be a JSON object with the following fields:
{
  "type": "Policy Answer" | "Data Insight" | "General",
  "answer": "The direct concise answer",
  "explanation": "A short explanation in simple business language",
  "reference": "Policy section (if policy) or data context (if data)",
  "confidence": "Based on complete information" | "Based on partial information" | "Requires clarification",
  "chartData": [] (optional: array of objects {name, value} for visual representation if it's a data insight)
}

Initial greeting: Greet the user, explain you support Salespersons and Leaders. 
Role Detection: Automatically infer role based on the question starters.`;
