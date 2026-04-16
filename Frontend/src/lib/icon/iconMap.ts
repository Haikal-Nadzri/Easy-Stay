// lib/iconMap.ts

import {
  Wifi,
  Tv,
  Wind,
  Refrigerator,
  Coffee,
  ShowerHead,
  Bed,
  Waves,
  Flame,
  Droplets,
  Home,
  Tent,
  type LucideIcon,
} from "lucide-react"

import {
  FaParking,
  FaSink,
  FaTree,
  FaUmbrellaBeach,
  FaHotTub,
  FaSwimmingPool,
  FaPumpSoap,
  FaPray
} from "react-icons/fa"

import { TbAirConditioning, TbChairDirector } from "react-icons/tb";
import { PiHandSoap, PiFan, PiBoxArrowDownLight, PiPicnicTableBold } from "react-icons/pi";
import { BiCloset } from "react-icons/bi";
import { FaMugHot } from "react-icons/fa6";
import { MdOutlineIron, MdOutlineDesk } from "react-icons/md";
import { GiParkBench } from "react-icons/gi";

/**
 * Exact Match Map
 */
const exactIconMap: Record<string, any> = {
  // ===== Amenities =====
  "air-conditioner": TbAirConditioning,
  "body wash": PiHandSoap,
  "ceiling fan": PiFan,
  "closet": BiCloset,
  "electric kettle": FaMugHot,
  "extra bed, pillow and blanket": Bed,
  "iron board": MdOutlineIron,
  "mini fridge": Refrigerator,
  "outdoor bench": GiParkBench,
  "outdoor chair": TbChairDirector,
  "prayer mat": FaPray,
  "shampoo": FaPumpSoap,
  "television": Tv,
  "television box": PiBoxArrowDownLight,
  "water heater": FaHotTub,
  "wi-fi": Wifi,
  "work desk and chair": MdOutlineDesk,

  // ===== Facilities =====
  "bbq area": Flame,
  "on-site parking": FaParking,
  "outdoor sink": FaSink,
  "outdoor stone seating area": PiPicnicTableBold,
  "private jetty": FaUmbrellaBeach,
  "resting hut": Tent,
  "shared pool": FaSwimmingPool,
  "tree hammock": FaTree,
}

/**
 * Fallback keywords
 */
const keywordIconMap: Record<string, any> = {
  wifi: Wifi,
  tv: Tv,
  fan: Wind,
  fridge: Refrigerator,
  kettle: Coffee,
  bed: Bed,
  parking: FaParking,
  pool: Waves,
  bbq: Flame,
  sink: FaSink,
  hammock: FaTree,
  hut: Tent,
  shower: ShowerHead,
  water: Droplets,
}

/**
 * Main Function
 */
export const getIconFromName = (name: unknown): LucideIcon => {
  if (!name || typeof name !== "string") {
    return Home
  }

  const lower = name.toLowerCase().trim()

  if (exactIconMap[lower]) {
    return exactIconMap[lower]
  }

  for (const keyword of Object.keys(keywordIconMap)) {
    if (lower.includes(keyword)) {
      return keywordIconMap[keyword]
    }
  }

  return Home
}