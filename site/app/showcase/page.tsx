import type { Metadata } from "next";
import { ShowcasePage } from "@/components/showcase/page";

export const metadata: Metadata = { title: "Showcase — YunUI", description: "Every YunUI component, live." };

export default function Showcase() {
  return <ShowcasePage />;
}
