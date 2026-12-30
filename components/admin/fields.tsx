import type { ChangeEvent } from "react";

type FieldProps = {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  required?: boolean;
  type?: string;
  placeholder?: string;
};

export function TextField({
  name,
  label,
  defaultValue,
  required,
  type = "text",
  placeholder,
  onChange,
}: FieldProps & { onChange?: (e: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-[13px] font-medium text-white/70">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        onChange={onChange}
        className="rounded-lg border border-white/14 bg-[#15171c] px-4 py-2.5 text-[15px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#d6dce6]"
      />
    </div>
  );
}

export function TextAreaField({
  name,
  label,
  defaultValue,
  required,
  rows = 4,
  placeholder,
  onChange,
}: FieldProps & {
  rows?: number;
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-[13px] font-medium text-white/70">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        required={required}
        rows={rows}
        placeholder={placeholder}
        defaultValue={defaultValue ?? undefined}
        onChange={onChange}
        className="rounded-lg border border-white/14 bg-[#15171c] px-4 py-2.5 text-[15px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#d6dce6]"
      />
    </div>
  );
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-white/85">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-[#d6dce6]"
      />
      {label}
    </label>
  );
}
