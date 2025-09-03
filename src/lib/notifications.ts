// Notification service
import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  updateDoc,
  doc,
  Timestamp
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Notification types
export type NotificationType = 
  | 'order_created'
  | 'order_paid'
  | 'order_shipped'
  | 'order_delivered'
  | 'refund_requested'
  | 'refund_approved'
  | 'refund_rejected'
  | 'affiliate_commission'
  | 'payout_processed'
  | 'course_progress'
  | 'system_alert';

// Notification interface
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: Date;
  relatedId?: string; // ID of related entity (order, product, etc.)
}

// Create a notification
export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: NotificationType,
  relatedId?: string
): Promise<Notification> {
  try {
    const notificationData = {
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: Timestamp.now(),
      relatedId,
    };
    
    const docRef = await addDoc(collection(db, 'notifications'), notificationData);
    
    const notification: Notification = {
      id: docRef.id,
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date(),
      relatedId,
    };
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

// Get unread notifications for a user
export async function getUnreadNotifications(userId: string): Promise<Notification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    
    const querySnapshot = await getDocs(q);
    const notifications: Notification[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      notifications.push({
        id: doc.id,
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        read: data.read,
        createdAt: data.createdAt.toDate(),
        relatedId: data.relatedId,
      });
    });
    
    return notifications;
  } catch (error) {
    console.error('Error fetching unread notifications:', error);
    return [];
  }
}

// Get all notifications for a user
export async function getAllNotifications(userId: string, limitCount: number = 50): Promise<Notification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const notifications: Notification[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      notifications.push({
        id: doc.id,
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        read: data.read,
        createdAt: data.createdAt.toDate(),
        relatedId: data.relatedId,
      });
    });
    
    return notifications;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

// Mark notification as read
export async function markNotificationAsRead(notificationId: string): Promise<void> {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      read: true,
      readAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

// Mark all notifications as read
export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    
    const updatePromises = querySnapshot.docs.map(doc => {
      return updateDoc(doc.ref, {
        read: true,
        readAt: Timestamp.now(),
      });
    });
    
    await Promise.all(updatePromises);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}

// Send email notification
export async function sendEmailNotification(
  email: string,
  subject: string,
  html: string
): Promise<void> {
  try {
    // In a real implementation, you would integrate with an email service like Resend or SendGrid
    // For now, we'll just log the email
    console.log(`Sending email to ${email}: ${subject}`);
    
    // Example integration with Resend:
    /*
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: email,
      subject: subject,
      html: html,
    });
    */
  } catch (error) {
    console.error('Error sending email notification:', error);
    throw error;
  }
}

// Send SMS notification
export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<void> {
  try {
    // In a real implementation, you would integrate with an SMS service
    // For now, we'll just log the SMS
    console.log(`Sending SMS to ${phoneNumber}: ${message}`);
  } catch (error) {
    console.error('Error sending SMS notification:', error);
    throw error;
  }
}