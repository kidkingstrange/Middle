/** Fixed shop details. Delivery, returns and contact details live in the database: see settings.ts. */
export const store = {
    name: "Middle",
    tagline: "Good things, fairly priced.",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    lowStock: 5,
    /** Hides downloads from shoppers. Selling and delivering them still works; set to true to bring the links back. */
    showDownloads: false,
};

/** The shop's own section of the database. See supabase/migrations/0001_initial.sql. */
export const db = { schema: "middle" } as const;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
/**
 * False until the shop is opened on purpose (NEXT_PUBLIC_SHOP_OPEN="true") with real Supabase keys set.
 * While false it shows the sample catalogue, takes no orders and stays out of search engines.
 */
export const hasDatabase = Boolean(process.env.NEXT_PUBLIC_SHOP_OPEN === "true" && url && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && !url.includes("your-project-ref"));

export const NIGERIAN_STATES = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
    "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
    "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau",
    "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
] as const;
