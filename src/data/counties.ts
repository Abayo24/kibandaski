import type { County } from "@/types/domain";

/** Kenya's 47 counties with approximate county-HQ coordinates. */
export const counties: County[] = [
  { slug: "mombasa", name: "Mombasa", lat: -4.0435, lng: 39.6682 },
  { slug: "kwale", name: "Kwale", lat: -4.1816, lng: 39.4606 },
  { slug: "kilifi", name: "Kilifi", lat: -3.6305, lng: 39.8499 },
  { slug: "tana-river", name: "Tana River", lat: -1.5, lng: 40.0333 },
  { slug: "lamu", name: "Lamu", lat: -2.2717, lng: 40.902 },
  { slug: "taita-taveta", name: "Taita-Taveta", lat: -3.3961, lng: 38.5561 },
  { slug: "garissa", name: "Garissa", lat: -0.4536, lng: 39.6401 },
  { slug: "wajir", name: "Wajir", lat: 1.7471, lng: 40.0573 },
  { slug: "mandera", name: "Mandera", lat: 3.9373, lng: 41.8569 },
  { slug: "marsabit", name: "Marsabit", lat: 2.3284, lng: 37.9899 },
  { slug: "isiolo", name: "Isiolo", lat: 0.3546, lng: 37.5822 },
  { slug: "meru", name: "Meru", lat: 0.0463, lng: 37.6559 },
  { slug: "tharaka-nithi", name: "Tharaka-Nithi", lat: -0.3333, lng: 37.65 },
  { slug: "embu", name: "Embu", lat: -0.5389, lng: 37.4596 },
  { slug: "kitui", name: "Kitui", lat: -1.3667, lng: 38.0106 },
  { slug: "machakos", name: "Machakos", lat: -1.5177, lng: 37.2634 },
  { slug: "makueni", name: "Makueni", lat: -1.7833, lng: 37.6333 },
  { slug: "nyandarua", name: "Nyandarua", lat: -0.2667, lng: 36.3833 },
  { slug: "nyeri", name: "Nyeri", lat: -0.4201, lng: 36.9476 },
  { slug: "kirinyaga", name: "Kirinyaga", lat: -0.4989, lng: 37.2803 },
  { slug: "muranga", name: "Murang'a", lat: -0.721, lng: 37.1526 },
  { slug: "kiambu", name: "Kiambu", lat: -1.1714, lng: 36.8356 },
  { slug: "turkana", name: "Turkana", lat: 3.1191, lng: 35.5973 },
  { slug: "west-pokot", name: "West Pokot", lat: 1.2389, lng: 35.1119 },
  { slug: "samburu", name: "Samburu", lat: 1.0968, lng: 36.698 },
  { slug: "trans-nzoia", name: "Trans Nzoia", lat: 1.0157, lng: 35.0062 },
  { slug: "uasin-gishu", name: "Uasin Gishu", lat: 0.5143, lng: 35.2698 },
  { slug: "elgeyo-marakwet", name: "Elgeyo-Marakwet", lat: 0.6703, lng: 35.5081 },
  { slug: "nandi", name: "Nandi", lat: 0.2037, lng: 35.105 },
  { slug: "baringo", name: "Baringo", lat: 0.4919, lng: 35.743 },
  { slug: "laikipia", name: "Laikipia", lat: 0.0167, lng: 37.0667 },
  { slug: "nakuru", name: "Nakuru", lat: -0.3031, lng: 36.08 },
  { slug: "narok", name: "Narok", lat: -1.0783, lng: 35.8601 },
  { slug: "kajiado", name: "Kajiado", lat: -1.8524, lng: 36.7768 },
  { slug: "kericho", name: "Kericho", lat: -0.3677, lng: 35.2831 },
  { slug: "bomet", name: "Bomet", lat: -0.7813, lng: 35.3416 },
  { slug: "kakamega", name: "Kakamega", lat: 0.2827, lng: 34.7519 },
  { slug: "vihiga", name: "Vihiga", lat: 0.0667, lng: 34.7167 },
  { slug: "bungoma", name: "Bungoma", lat: 0.5635, lng: 34.5606 },
  { slug: "busia", name: "Busia", lat: 0.4608, lng: 34.1115 },
  { slug: "siaya", name: "Siaya", lat: 0.0612, lng: 34.2881 },
  { slug: "kisumu", name: "Kisumu", lat: -0.0917, lng: 34.768 },
  { slug: "homa-bay", name: "Homa Bay", lat: -0.5273, lng: 34.4571 },
  { slug: "migori", name: "Migori", lat: -1.0634, lng: 34.4731 },
  { slug: "kisii", name: "Kisii", lat: -0.6817, lng: 34.768 },
  { slug: "nyamira", name: "Nyamira", lat: -0.5633, lng: 34.9358 },
  { slug: "nairobi", name: "Nairobi", lat: -1.2864, lng: 36.8172 },
].sort((a, b) => a.name.localeCompare(b.name));

export const countyBySlug = (slug: string) => counties.find((c) => c.slug === slug);
export const countyByName = (name: string) => counties.find((c) => c.name === name);

/** Rough Kenya bounds (matches the database check constraint). */
export const KENYA_BOUNDS = { minLat: -5, maxLat: 5.5, minLng: 33.5, maxLng: 42.5 };
export const inKenya = (lat: number, lng: number) =>
  lat >= KENYA_BOUNDS.minLat && lat <= KENYA_BOUNDS.maxLat && lng >= KENYA_BOUNDS.minLng && lng <= KENYA_BOUNDS.maxLng;
