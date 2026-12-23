/** Fixed shop details. Delivery, returns and contact details live in the database: see settings.ts. */
export const store = {
    name: "Middle",
    tagline: "Good things, fairly priced.",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    lowStock: 5,
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
/** False until real Supabase keys are set; the shop then shows its sample catalogue. */
export const hasDatabase = Boolean(url && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && !url.includes("your-project-ref"));

export const NIGERIAN_STATES = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
    "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
    "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau",
    "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
] as const;
