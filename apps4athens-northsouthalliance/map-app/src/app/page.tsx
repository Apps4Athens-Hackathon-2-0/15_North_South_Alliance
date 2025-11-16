import FiltersPanel from "@/components/FiltersPanel";
import { Suspense } from "react";

export default function Home() {
  return (
    <Suspense>
      <FiltersPanel />
    </Suspense>
  );
}
