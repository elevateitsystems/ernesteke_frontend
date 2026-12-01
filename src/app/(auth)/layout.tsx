import { Hydrated } from "@/components/shared/hydrated";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <Hydrated>{children}</Hydrated>;
}
