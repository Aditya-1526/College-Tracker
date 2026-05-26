"use client";

import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useSaveCollege } from "@/hooks/use-colleges";

export function SaveButton({ collegeId, isSaved }: { collegeId: string; isSaved?: boolean }) {
  const { user } = useAuth();
  const router = useRouter();
  const saveCollege = useSaveCollege();

  return (
    <Button
      type="button"
      variant={isSaved ? "secondary" : "primary"}
      size="sm"
      aria-label={isSaved ? "Remove saved college" : "Save college"}
      disabled={saveCollege.isPending}
      onClick={() => {
        if (!user) {
          router.push("/login");
          return;
        }
        saveCollege.mutate({ collegeId, saved: Boolean(isSaved) });
      }}
    >
      <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} aria-hidden />
      {isSaved ? "Saved" : "Save"}
    </Button>
  );
}
