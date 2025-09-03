import { NextRequest } from 'next/server';
import { createClick } from '@/lib/firestore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Create click record
    const clickId = `click_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await createClick(clickId, body);
    
    return new Response(
      JSON.stringify({ success: true, clickId }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error creating click record:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to create click record' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}