import type { InternshipStat, InternshipListing } from "../../../../shared/types/internship";

export const internshipStats: InternshipStat[] = [
  { id: "s1", value: "48", label: "Open Roles", trendText: "12 new this week" },
  { id: "s2", value: "3", label: "Application sent", trendText: "2 in review" },
  { id: "s3", value: "92%", label: "Hot Opportunity", trendText: "A great role to kickstart your tech career" },
];

export const internshipRoleOptions = ["All Roles", "Frontend", "Backend", "Full-stack", "Mobile", "Remote"];

const skillColorMap = {
  react: "border-blue-200 bg-blue-50 text-blue-600",
  css3: "border-orange-200 bg-orange-50 text-orange-600",
  git: "border-pink-200 bg-pink-50 text-pink-600",
  api: "border-[#7800B3]/30 bg-[#F1EFFF] text-[#7800B3]",
};

const listingTemplates: Omit<InternshipListing, "id" | "status">[] = [
  { title: "Frontend Developer Intern", companyName: "Stripe", location: "Remote", matchPercent: 92, skills: [{ label: "React", colorClass: skillColorMap.react }, { label: "CSS3", colorClass: skillColorMap.css3 }, { label: "Git & GitHub", colorClass: skillColorMap.git }], priceText: "₦280,000 / month" },
  { title: "Backend Developer Intern", companyName: "Flutterwave", location: "Lagos, Hybrid", matchPercent: 86, skills: [{ label: "REST APIs", colorClass: skillColorMap.api }, { label: "Git & GitHub", colorClass: skillColorMap.git }], priceText: "₦300,000 / month" },
  { title: "Full-stack Software Intern", companyName: "Paystack", location: "Remote", matchPercent: 84, skills: [{ label: "React", colorClass: skillColorMap.react }, { label: "REST APIs", colorClass: skillColorMap.api }, { label: "CSS3", colorClass: skillColorMap.css3 }], priceText: "₦320,000 / month" },
  { title: "Mobile Developer Intern", companyName: "Kuda", location: "Lagos, Hybrid", matchPercent: 79, skills: [{ label: "React", colorClass: skillColorMap.react }, { label: "Git & GitHub", colorClass: skillColorMap.git }], priceText: "₦250,000 / month" },
  { title: "Frontend Engineer Intern", companyName: "Interswitch", location: "Remote", matchPercent: 76, skills: [{ label: "React", colorClass: skillColorMap.react }, { label: "CSS3", colorClass: skillColorMap.css3 }], priceText: "₦260,000 / month" },
  { title: "API Engineering Intern", companyName: "Moniepoint", location: "Abuja, Hybrid", matchPercent: 73, skills: [{ label: "REST APIs", colorClass: skillColorMap.api }, { label: "Git & GitHub", colorClass: skillColorMap.git }], priceText: "₦290,000 / month" },
];

export const internshipPreviewListings: InternshipListing[] = listingTemplates.map((listing, index) => ({
  ...listing,
  id: `int-${index + 1}`,
  status: index === 1 ? "Closing soon" : "Open",
}));

export const totalOpenRoles = 48;

// Demo listings stay isolated here until internship search is connected to its API.
export const allInternshipListings: InternshipListing[] = Array.from({ length: totalOpenRoles }, (_, i) => ({
  ...listingTemplates[i % listingTemplates.length],
  matchPercent: Math.max(65, listingTemplates[i % listingTemplates.length].matchPercent - Math.floor(i / listingTemplates.length) * 2),
  id: `int-all-${i + 1}`,
  status: i % 5 === 1 ? "Closing soon" : "Open",
}));
