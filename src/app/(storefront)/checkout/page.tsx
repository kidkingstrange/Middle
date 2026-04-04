import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const CheckoutClient = dynamic(() => import('./CheckoutClient'), {
    ssr: false,
    loading: () => (
        <div className="flex-1 w-full flex min-h-screen items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
    )
});

export default function CheckoutPage() {
    return <CheckoutClient />;
}
