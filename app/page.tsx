// Server shell: homepage copy (ko/en) is rendered by HomePageClient.
import type { Metadata } from "next";
import { HomePageClient } from "@/components/home/home-page-client";

export const metadata: Metadata = {
  title: { absolute: "Soohyung Lee (이수형) — Epigenetics & Computational Biology | SHawn_LAB" },
  description:
    "Researcher homepage of Dr. Soohyung Lee: epigenetics, computational biology, endometrial aging, and the Pan-Cancer Clock.",
};

export default function Home() {
  return <HomePageClient />;
}
