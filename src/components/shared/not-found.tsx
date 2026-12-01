import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./ui";

export function Missing({ what, href, action }: { what: string; href: string; action: string }) {
  return (
    <div className="flex flex-1 items-center justify-center py-10">
      <EmptyState icon={SearchX} title={`${what} not found`} body="It may have been removed, or the link is out of date.">
        <Button asChild variant="flat"><Link href={href}>{action}</Link></Button>
      </EmptyState>
    </div>
  );
}
