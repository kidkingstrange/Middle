"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";

/** Shows a change in the shop straight away instead of after the one-minute cache. */
export async function refreshShop() {
    await requireAdmin();
    revalidateTag("shop");
    revalidatePath("/", "layout");
}
