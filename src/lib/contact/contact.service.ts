// Contact service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, Timestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Send contact message
export async function sendContactMessage(contactData: any) {
  try {
    const messageId = uuidv4();
    const messageRef = doc(collection(db, 'contact_messages'), messageId);
    
    const message = {
      messageId: messageId,
      ...contactData,
      status: 'pending', // pending, replied, closed
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    
    await setDoc(messageRef, message);
    
    return { success: true, messageId: messageId };
  } catch (error) {
    console.error('Error sending contact message:', error);
    return { success: false, error: error.message };
  }
}

// Send support ticket
export async function sendSupportTicket(ticketData: any) {
  try {
    const ticketId = uuidv4();
    const ticketRef = doc(collection(db, 'support_tickets'), ticketId);
    
    const ticket = {
      ticketId: ticketId,
      ...ticketData,
      status: 'open', // open, in-progress, resolved, closed
      priority: 'medium', // low, medium, high, urgent
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    
    await setDoc(ticketRef, ticket);
    
    return { success: true, ticketId: ticketId };
  } catch (error) {
    console.error('Error sending support ticket:', error);
    return { success: false, error: error.message };
  }
}

export default {
  sendContactMessage,
  sendSupportTicket
};