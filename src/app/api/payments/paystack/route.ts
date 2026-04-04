import { NextResponse } from 'next/server';
export async function GET() { return NextResponse.json({ route: 'src/app/api/payments/paystack' }); }
export async function POST() { return NextResponse.json({ route: 'src/app/api/payments/paystack' }); }
