export const HOUSE_SUBMISSIONS_EMAIL = "Hornsandhalos619@gmail.com";

export const WORK_CATEGORIES = [
  { id: "graphic-apparel", label: "Graphic / Apparel Design" },
  { id: "digital-art-print", label: "Digital Art / Print" },
  { id: "3d-asset-pack", label: "3D / Asset Pack" },
  { id: "physical-product", label: "Physical Product" },
  { id: "custom-art", label: "Custom Art" },
  { id: "other", label: "Other" },
] as const;

export type WorkCategoryId = (typeof WORK_CATEGORIES)[number]["id"];
