"use client";

import { useFormStatus } from "react-dom";
import { FormButton } from "@/components/ui/FormButton";

export function AdminSubmitButton({ children = "Save" }: { children?: string }) {
  const { pending } = useFormStatus();
  return (
    <FormButton
      type="submit"
      state={pending ? "loading" : "default"}
      className="cursor-pointer bg-[#d6dce6] text-[14px] font-semibold text-[#0d0e11] hover:bg-white"
    >
      {children}
    </FormButton>
  );
}
