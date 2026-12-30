import { Home } from "@/components/home/home";
import facts from "@/lib/facts.generated.json";

export default function Page() {
  return <Home facts={facts} />;
}
