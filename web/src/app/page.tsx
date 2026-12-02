import { HeroSection } from "@/components/hero-section";
import { LibrarySection } from "@/components/library-section";
import { ComboSection } from "@/components/combo-section";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <LibrarySection />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ComboSection />
      </div>
    </div>
  );
}
