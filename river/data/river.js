// Everything the river may say about itself. To give another river a voice,
// replace this file: no other file holds a fact about the Buriganga.
// A reading without a source does not go in.
const S = {
  star2025: { title: "Buriganga runs pitch-dark even in monsoon, The Daily Star, 2025", url: "https://www.thedailystar.net/supplements/world-rivers-day-2025/news/buriganga-runs-pitch-dark-even-monsoon-3996446" },
  star2024: { title: "Rivers around Dhaka stay heavily polluted, The Daily Star, 21 September 2024", url: "https://www.thedailystar.net/environment/pollution/water-pollution/news/rivers-around-dhaka-stay-heavily-polluted-3708711" },
  fe2026: { title: "Buriganga, Turag choke on waste, The Financial Express, 9 September 2026", url: "https://thefinancialexpress.com.bd/environment/buriganga-turag-choke-on-waste-as-bangladesh-moves-to-revive-dhakas-dying-rivers" },
  ecr97: { title: "Environment Conservation Rules 1997, Schedules 3 and 10, reprinted in a JICA report", url: "https://openjicareport.jica.go.jp/pdf/12087870_02.pdf" },
  ecr23: { title: "Environment Conservation Rules 2023 surface water table, reprinted in a Balu River study, Research Square", url: "https://www.researchsquare.com/article/rs-5723330/v1" },
  hc: { title: "Rights of rivers in Bangladesh, Eco Jurisprudence Monitor, with the judgments", url: "https://ecojurisprudence.org/initiatives/rights-of-rivers-in-bangladesh/" },
  ad: { title: "Appellate Division, Civil Petition No. 3039 of 2019, 17 February 2020", url: "https://www-test.qmul.ac.uk/decentering-human/media/law/docs/research/River-Turag----Bangladesh-Suprem-Court---2020.pdf" },
  eaf: { title: "Bangladeshi rivers' legal personhood meaningless without enforcement, East Asia Forum, 16 August 2025", url: "https://eastasiaforum.org/2025/08/16/bangladeshi-rivers-legal-personhood-meaningless-without-enforcement" },
};

export const RIVER = {
  id: "buriganga",
  name: "Buriganga",
  nameLocal: "বুড়িগঙ্গা",
  localLang: "bn",
  place: "Dhaka, Bangladesh",
  checked: "2026-12-27",
  guardian: "National River Conservation Commission (NRCC)",
  // Dissolved oxygen, mg/L. "month" is null when the source gives none.
  readings: [
    { year: 2022, month: 3, place: "Postogola bridge", oxygen: 0.1, by: "not stated by the source", source: S.star2025 },
    { year: 2022, month: 4, place: "Bosila", oxygen: 0.1, by: "Department of Environment, 2022 report", source: S.star2024 },
    { year: 2022, month: 7, place: "Bangladesh-China Friendship Bridge", oxygen: 6.26, by: "Department of Environment, 2022 report", note: "Highest value of that month. The article does not print the year next to it.", source: S.star2024 },
    { year: 2023, month: 3, place: "Postogola bridge", oxygen: 0.1, by: "Department of Environment, draft 2023 report", source: S.star2025 },
    { year: 2023, month: 7, place: "Postogola bridge", oxygen: 6.01, by: "Department of Environment, draft 2023 report", note: "The article does not print the year next to it.", source: S.star2025 },
  ],
  undated: [
    { text: "Average dissolved oxygen 1.70 to 2.68 mg/L and biochemical oxygen demand 10.67 to 13 mg/L, from a Navy report presented on 13 August 2026. The article gives no sampling dates or places.", source: S.fe2026 },
  ],
  standards: {
    oxygenMin: { value: 5, unit: "mg/L", meaning: "Least dissolved oxygen for water usable for fisheries", source: S.ecr23 },
    bodMax: { value: 6, unit: "mg/L", meaning: "Most biochemical oxygen demand for water usable for fisheries", source: S.ecr23 },
    effluentBod: { value: 50, unit: "mg/L", meaning: "Most biochemical oxygen demand in industrial waste water let into inland surface water, 1997 rules. The rules were replaced in 2023, so check the current schedule for your industry.", source: S.ecr97 },
  },
  standing: [
    { when: "2019", status: "decided", text: "The High Court Division, in Writ Petition 13989 of 2016, declared the Turag and all rivers in Bangladesh legal persons, and named the National River Conservation Commission as their guardian.", source: S.hc },
    { when: "17 February 2020", status: "changed", text: "The Appellate Division changed several of the High Court's directions, for example on new laws, loans and elections.", source: S.ad },
    { when: "2025", status: "reported", text: "A legal analysis reports that the Appellate Division left legal personhood in place but made key directions non-binding.", source: S.eaf },
    { when: "Open", status: "disputed", text: "The High Court also told project owners to get a no-objection certificate from the Commission. Whether that still binds them after the appeal is not clear from the sources read here.", source: S.eaf },
    { when: "Today", status: "reported", text: "The same analysis says the Commission has no power to enforce.", source: S.eaf },
  ],
};
