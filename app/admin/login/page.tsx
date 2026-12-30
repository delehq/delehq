import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="admin-shell flex min-h-screen items-center justify-center bg-[#0d0e11] px-5 text-[#f4f6fa]">
      <LoginForm />
    </div>
  );
}
