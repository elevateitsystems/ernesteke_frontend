import { Hydrated } from "@/components/shared/hydrated";

export default function ProviderOnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Hydrated>
      <main className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col bg-offwhite bg-glow lg:my-6 lg:min-h-0 lg:overflow-hidden lg:rounded-[32px] lg:shadow-sheet">
        {children}
      </main>
    </Hydrated>
  );
}
