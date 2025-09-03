'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { getOrder } from '@/lib/firestore';
import { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createDownloadToken, generateSecureDownloadLink } from '@/lib/file-delivery';

export default function DownloadPage() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const orderId = searchParams.get('orderId');
  const productId = searchParams.get('productId');

  useEffect(() => {
    if (orderId && currentUser) {
      fetchOrder();
    }
  }, [orderId, currentUser]);

  const fetchOrder = async () => {
    if (!orderId || !currentUser) return;
    
    try {
      const orderData = await getOrder(orderId);
      
      // Check if the order belongs to the current user
      if (orderData && orderData.buyerId === currentUser.uid) {
        setOrder(orderData);
      }
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId: string) => {
    if (!order || !currentUser || !productId) return;
    
    setDownloading(true);
    
    try {
      // Create a download token
      const token = createDownloadToken(orderId, productId, currentUser.uid);
      
      // Validate the download request
      const validationResponse = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          orderId,
          productId,
          userId: currentUser.uid,
        }),
      });
      
      const validationData = await validationResponse.json();
      
      if (!validationData.valid) {
        throw new Error('Download validation failed');
      }
      
      // Generate download link
      const downloadUrl = await generateSecureDownloadLink(fileId);
      
      // Redirect to download
      window.location.href = downloadUrl;
    } catch (error) {
      console.error('Error downloading file:', error);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="mt-2 text-gray-600">You don't have permission to access this content.</p>
          <Button onClick={() => router.push('/dashboard/library')} className="mt-4">
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold">Download Content</h1>
      
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="font-medium">Order ID:</span>
              <span>{order.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Order Date:</span>
              <span>{order.createdAt.toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Status:</span>
              <span className="capitalize">{order.status}</span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Download Files</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* In a real implementation, we would map through the actual files associated with the product */}
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="font-medium">Product Manual.pdf</h3>
                <p className="text-sm text-gray-600">PDF Document</p>
              </div>
              <Button 
                onClick={() => handleDownload('manual.pdf')}
                disabled={downloading}
              >
                {downloading ? 'Downloading...' : 'Download'}
              </Button>
            </div>
            
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="font-medium">Product Assets.zip</h3>
                <p className="text-sm text-gray-600">ZIP Archive</p>
              </div>
              <Button 
                onClick={() => handleDownload('assets.zip')}
                disabled={downloading}
              >
                {downloading ? 'Downloading...' : 'Download'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}