// Canonical list of Mauritania's 15 wilayas, matching the donor-facing app
// (blood-don) so admin data lines up with what donors actually select.
export const REGIONS = [
  "Nouakchott Ouest",
  "Nouakchott Nord",
  "Nouakchott Sud",
  "Trarza",
  "Brakna",
  "Gorgol",
  "Assaba",
  "Guidimagha",
  "Hodh El Gharbi",
  "Hodh Ech Chargui",
  "Tagant",
  "Adrar",
  "Tiris Zemmour",
  "Inchiri",
  "Dakhlet Nouadhibou",
] as const;

export const REGION_NAMES_AR: Record<string, string> = {
  "Nouakchott Ouest": "نواكشوط الغربية",
  "Nouakchott Nord": "نواكشوط الشمالية",
  "Nouakchott Sud": "نواكشوط الجنوبية",
  Trarza: "الترارزة",
  Brakna: "البراكنة",
  Gorgol: "كركول",
  Assaba: "العصابة",
  Guidimagha: "كيديماغا",
  "Hodh El Gharbi": "الحوض الغربي",
  "Hodh Ech Chargui": "الحوض الشرقي",
  Tagant: "التكانت",
  Adrar: "آدرار",
  "Tiris Zemmour": "تيرس زمور",
  Inchiri: "إينشيري",
  "Dakhlet Nouadhibou": "داخلة نواذيبو",
};
