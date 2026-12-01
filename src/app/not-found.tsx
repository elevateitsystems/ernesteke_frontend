import { Missing } from "@/components/shared/not-found";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh">
      <Missing what="Page" href="/" action="Go home" />
    </main>
  );
}
