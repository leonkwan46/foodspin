import { NextResponse } from 'next/server';

export async function GET() {
  const checks = {
    serverApiKey: !!process.env.GOOGLE_PLACES_API_KEY,
    clientApiKey: !!process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY,
    keysMatch: process.env.GOOGLE_PLACES_API_KEY === process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY,
  };

  // Don't expose actual key values in response
  return NextResponse.json({
    status: 'ok',
    checks,
    message: checks.serverApiKey && checks.clientApiKey && checks.keysMatch
      ? 'API keys configured correctly'
      : 'API keys not configured properly',
  });
}
