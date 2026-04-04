"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, UploadCloud, File as FileIcon } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const formSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    slug: z.string().min(2, "Slug must be at least 2 characters."),
    description: z.string().optional(),
    price: z.coerce.number().min(0, "Price must be a positive number."),
    compare_at_price: z.coerce.number().nullable().optional(),
    product_type: z.enum(["physical", "digital"]),
    category: z.string().optional(),
    stock_quantity: z.coerce.number().min(0).default(0),
    is_active: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof formSchema>;

interface ProductFormProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialData?: any;
}

export function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter();
    const supabase = createClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // File upload states
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [digitalFile, setDigitalFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Ensure the default values match the exact expected types from the schema
    const defaultValues: Partial<ProductFormValues> = initialData ? {
        name: initialData.name || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        price: initialData.price ? Number(initialData.price) : 0,
        compare_at_price: initialData.compare_at_price ? Number(initialData.compare_at_price) : null,
        product_type: initialData.product_type === "digital" ? "digital" : "physical",
        category: initialData.category || "",
        stock_quantity: initialData.stock_quantity ? Number(initialData.stock_quantity) : 0,
        is_active: initialData.is_active === undefined ? true : Boolean(initialData.is_active),
    } : {
        name: "",
        slug: "",
        description: "",
        price: 0,
        compare_at_price: null,
        product_type: "physical",
        category: "",
        stock_quantity: 0,
        is_active: true,
    };

    const form = useForm<ProductFormValues>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(formSchema) as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        defaultValues: defaultValues as any,
    });

    const productType = form.watch("product_type");

    // Auto-generate slug from name
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        form.setValue("name", value);
        if (!initialData) {
            const generatedSlug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)+/g, "");
            form.setValue("slug", generatedSlug);
        }
    };

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        setError(null);

        try {
            let imageUrls: string[] = initialData?.images || [];
            let digitalFileUrl: string | null = initialData?.digital_file_url || null;

            // 1. Upload Image (if provided)
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${data.slug}-${Math.random()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('product-images')
                    .upload(fileName, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('product-images')
                    .getPublicUrl(fileName);

                imageUrls = [publicUrl]; // For now, replacing images array
            }

            // 2. Upload Digital File (if digital and provided)
            if (data.product_type === 'digital' && digitalFile) {
                const fileName = `${data.slug}-${Math.random()}-${digitalFile.name}`;
                const { error: digitalUploadError, data: digitalUploadData } = await supabase.storage
                    .from('digital-products')
                    .upload(fileName, digitalFile);

                if (digitalUploadError) throw digitalUploadError;
                // Store just the path, generating signed URL happens at checkout/download time
                digitalFileUrl = digitalUploadData.path;
            }

            // 3. Save to Database
            const payload = {
                ...data,
                images: imageUrls,
                digital_file_url: digitalFileUrl,
            };

            if (initialData) {
                const { error: updateError } = await supabase
                    .from('products')
                    .update(payload)
                    .eq('id', initialData.id);
                if (updateError) throw updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('products')
                    .insert(payload);
                if (insertError) throw insertError;
            }

            router.push('/admin/products');
            router.refresh();

        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : "An error occurred while saving the product.";
            setError(errorMsg);
            setIsSubmitting(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                {error && (
                    <div className="p-4 bg-error/10 text-error rounded-md text-sm font-medium border border-error/20">
                        {error}
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-3">

                    {/* Main Info */}
                    <div className="md:col-span-2 space-y-6">
                        <Card className="border-primary/10 shadow-sm">
                            <CardHeader>
                                <CardTitle>Basic Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Product Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="E.g. Royal Purple T-Shirt" {...field} onChange={handleNameChange} className="focus:ring-primary/50" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="slug"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Slug</FormLabel>
                                            <FormControl>
                                                <Input placeholder="royal-purple-tshirt" {...field} className="focus:ring-primary/50" />
                                            </FormControl>
                                            <FormDescription>The URL-friendly version of the name.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Describe the product..."
                                                    className="min-h-[150px] focus:ring-primary/50"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <Card className="border-primary/10 shadow-sm">
                            <CardHeader>
                                <CardTitle>Pricing</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Price (NGN)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="0.00" {...field} className="focus:ring-primary/50" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="compare_at_price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Compare-at Price (NGN)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    placeholder="0.00"
                                                    {...field}
                                                    value={field.value || ''}
                                                    className="focus:ring-primary/50"
                                                />
                                            </FormControl>
                                            <FormDescription>To show a discounted strikethrough price.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        <Card className="border-primary/10 shadow-sm">
                            <CardHeader>
                                <CardTitle>Status & Type</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="is_active"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border border-primary/10 p-4">
                                            <div className="space-y-0.5">
                                                <FormLabel className="text-base">Active</FormLabel>
                                                <FormDescription>Product will be visible on the store.</FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    className="data-[state=checked]:bg-success"
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="product_type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Product Type</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="focus:ring-primary/50">
                                                        <SelectValue placeholder="Select a type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="physical">Physical Product</SelectItem>
                                                    <SelectItem value="digital">Digital Product</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category</FormLabel>
                                            <FormControl>
                                                <Input placeholder="E.g. Electronics, Fashion" {...field} className="focus:ring-primary/50" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {productType === 'physical' && (
                                    <FormField
                                        control={form.control}
                                        name="stock_quantity"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Inventory Quantity</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} className="focus:ring-primary/50" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-primary/10 shadow-sm">
                            <CardHeader>
                                <CardTitle>Media Files</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Image Upload */}
                                <div className="grid w-full max-w-sm items-center gap-1.5">
                                    <label className="text-sm font-medium leading-none">Product Image</label>
                                    <label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-primary/20 border-dashed rounded-lg cursor-pointer bg-primary-faint hover:bg-primary-faint/80 transition-colors">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <UploadCloud className="w-8 h-8 mb-2 text-primary" />
                                            <p className="text-xs text-neutral-500">
                                                {imageFile ? imageFile.name : (
                                                    (initialData?.images && initialData.images.length > 0) ? "Image uploaded. Click to replace." : "Click to upload an image"
                                                )}
                                            </p>
                                        </div>
                                        <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={(e) => {
                                            if (e.target.files && e.target.files.length > 0) {
                                                setImageFile(e.target.files[0]);
                                            }
                                        }} />
                                    </label>
                                </div>

                                {/* Digital File Upload */}
                                {productType === 'digital' && (
                                    <div className="grid w-full max-w-sm items-center gap-1.5 mt-4">
                                        <label className="text-sm font-medium leading-none">Digital File (Secure)</label>
                                        <label htmlFor="digital-upload" className="flex flex-col items-center justify-center w-full h-24 border-2 border-primary/20 border-dashed rounded-lg cursor-pointer bg-primary-light/5 hover:bg-primary-light/10 transition-colors">
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <FileIcon className="w-6 h-6 mb-2 text-primary-dark" />
                                                <p className="text-xs text-neutral-500">
                                                    {digitalFile ? digitalFile.name : (
                                                        initialData?.digital_file_url ? "File uploaded. Click to replace." : "Upload downloadable file"
                                                    )}
                                                </p>
                                            </div>
                                            <input id="digital-upload" type="file" className="hidden" onChange={(e) => {
                                                if (e.target.files && e.target.files.length > 0) {
                                                    setDigitalFile(e.target.files[0]);
                                                }
                                            }} />
                                        </label>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push('/admin/products')}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="btn-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            initialData ? 'Update Product' : 'Create Product'
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
