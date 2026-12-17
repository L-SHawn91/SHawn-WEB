// Server shell: the main page is a single search box rendered by HomePageClient (ko/en).
import type { Metadata } from "next";
import { HomePageClient } from "@/components/home/home-page-client";

export const metadata: Metadata = {
  title: { absolute: "SHawn_LAB" },
  description: "Search public papers and datasets. SHawn_LAB — Dr. Soohyung Lee.",
};

export default function Home() {
  return <HomePageClient />;
}
