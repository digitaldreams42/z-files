'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getOrdersByBuyer } from '@/lib/firestore';
import { Order, Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function Library() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchOrders();
    }
  }, [currentUser]);

  const fetchOrders = async () => {
    if (!currentUser) return;
    
    try {
      const buyerOrders = await getOrdersByBuyer(currentUser.uid);
      // Filter for paid orders only
      const paidOrders = buyerOrders.filter(order => order.status === 'paid');
      setOrders(paidOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">My Library</h1>
        <p className="mt-2 text-gray-600">Access your purchased products and downloads.</p>
        
        {orders.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-gray-500">You haven't purchased any products yet.</p>
            <Button onClick={() => window.location.href = '/'} className="mt-4">
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <Card key={order.orderId}>
                <CardHeader>
                  <CardTitle>Order #{order.orderId.substring(0, 8)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Purchased on {order.createdAt.toLocaleDateString()}</p>
                      <p className="text-lg font-semibold">{order.currency} {order.total.toFixed(2)}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium">Items:</h4>
                      <ul className="mt-2 space-y-1">
                        {order.items.map((item, index) => (
                          <li key={index} className="text-sm text-gray-600">
                            {item.productId} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <Button className="w-full">
                      Access Content
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}