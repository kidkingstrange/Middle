import { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-neutral-100 md:flex-row">
            <AdminSidebar />
            <div className="flex flex-1 flex-col">
                <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 w-full max-w-7xl mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
