import { Skeleton } from "@/components/ui/skeleton";

export default function BetDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6">
      <Skeleton className="mb-5 h-4 w-36" />
      <Skeleton className="h-[520px] w-full rounded-2xl" />
    </main>
  );
}
