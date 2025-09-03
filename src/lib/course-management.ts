// Course curriculum service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, increment } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Create a new course
export async function createCourse(courseData: any) {
  try {
    const courseId = doc(collection(db, 'courses')).id;
    const courseRef = doc(collection(db, 'courses'), courseId);
    
    const course = {
      courseId: courseId,
      ...courseData,
      lessons: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(courseRef, course);
    
    return { success: true, courseId: courseId };
  } catch (error) {
    console.error('Error creating course:', error);
    return { success: false, error: error.message };
  }
}

// Get course by ID
export async function getCourse(courseId: string) {
  try {
    const courseRef = doc(collection(db, 'courses'), courseId);
    const courseSnap = await getDoc(courseRef);
    
    if (courseSnap.exists()) {
      return { success: true, data: { id: courseSnap.id, ...courseSnap.data() } };
    } else {
      return { success: false, error: 'Course not found' };
    }
  } catch (error) {
    console.error('Error getting course:', error);
    return { success: false, error: error.message };
  }
}

// Update course
export async function updateCourse(courseId: string, courseData: any) {
  try {
    const courseRef = doc(collection(db, 'courses'), courseId);
    
    const updateData = {
      ...courseData,
      updatedAt: new Date()
    };
    
    await updateDoc(courseRef, updateData);
    
    return { success: true, courseId: courseId };
  } catch (error) {
    console.error('Error updating course:', error);
    return { success: false, error: error.message };
  }
}

// Delete course
export async function deleteCourse(courseId: string) {
  try {
    const courseRef = doc(collection(db, 'courses'), courseId);
    await deleteDoc(courseRef);
    
    return { success: true, courseId: courseId };
  } catch (error) {
    console.error('Error deleting course:', error);
    return { success: false, error: error.message };
  }
}

// Add lesson to course
export async function addLessonToCourse(courseId: string, lessonData: any) {
  try {
    const lessonId = doc(collection(db, 'lessons')).id;
    const lessonRef = doc(collection(db, 'lessons'), lessonId);
    
    const lesson = {
      lessonId: lessonId,
      courseId: courseId,
      ...lessonData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(lessonRef, lesson);
    
    // Update course with new lesson reference
    const courseRef = doc(collection(db, 'courses'), courseId);
    await updateDoc(courseRef, {
      lessons: increment(1),
      updatedAt: new Date()
    });
    
    return { success: true, lessonId: lessonId };
  } catch (error) {
    console.error('Error adding lesson to course:', error);
    return { success: false, error: error.message };
  }
}

// Get lessons for course
export async function getCourseLessons(courseId: string) {
  try {
    const lessonsQuery = query(
      collection(db, 'lessons'),
      where('courseId', '==', courseId),
      orderBy('order', 'asc')
    );
    
    const lessonsSnapshot = await getDocs(lessonsQuery);
    const lessons: any[] = [];
    
    lessonsSnapshot.forEach((doc) => {
      lessons.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: lessons };
  } catch (error) {
    console.error('Error getting course lessons:', error);
    return { success: false, error: error.message };
  }
}

// Get lesson by ID
export async function getLesson(lessonId: string) {
  try {
    const lessonRef = doc(collection(db, 'lessons'), lessonId);
    const lessonSnap = await getDoc(lessonRef);
    
    if (lessonSnap.exists()) {
      return { success: true, data: { id: lessonSnap.id, ...lessonSnap.data() } };
    } else {
      return { success: false, error: 'Lesson not found' };
    }
  } catch (error) {
    console.error('Error getting lesson:', error);
    return { success: false, error: error.message };
  }
}

// Update lesson
export async function updateLesson(lessonId: string, lessonData: any) {
  try {
    const lessonRef = doc(collection(db, 'lessons'), lessonId);
    
    const updateData = {
      ...lessonData,
      updatedAt: new Date()
    };
    
    await updateDoc(lessonRef, updateData);
    
    return { success: true, lessonId: lessonId };
  } catch (error) {
    console.error('Error updating lesson:', error);
    return { success: false, error: error.message };
  }
}

// Delete lesson
export async function deleteLesson(lessonId: string) {
  try {
    const lessonRef = doc(collection(db, 'lessons'), lessonId);
    await deleteDoc(lessonRef);
    
    return { success: true, lessonId: lessonId };
  } catch (error) {
    console.error('Error deleting lesson:', error);
    return { success: false, error: error.message };
  }
}

// Track lesson progress
export async function trackLessonProgress(userId: string, lessonId: string, progressData: any) {
  try {
    const progressId = `${userId}_${lessonId}`;
    const progressRef = doc(collection(db, 'lesson_progress'), progressId);
    
    const progress = {
      progressId: progressId,
      userId: userId,
      lessonId: lessonId,
      ...progressData,
      updatedAt: new Date(),
      createdAt: progressData.createdAt || new Date()
    };
    
    await setDoc(progressRef, progress, { merge: true });
    
    return { success: true, progressId: progressId };
  } catch (error) {
    console.error('Error tracking lesson progress:', error);
    return { success: false, error: error.message };
  }
}

// Get user progress for course
export async function getUserCourseProgress(userId: string, courseId: string) {
  try {
    // Get all lessons for the course
    const lessonsResult = await getCourseLessons(courseId);
    
    if (!lessonsResult.success) {
      return { success: false, error: lessonsResult.error };
    }
    
    const lessons = lessonsResult.data;
    const totalLessons = lessons.length;
    
    // Get user progress for each lesson
    let completedLessons = 0;
    const progressData: any[] = [];
    
    for (const lesson of lessons) {
      const progressId = `${userId}_${lesson.lessonId}`;
      const progressRef = doc(collection(db, 'lesson_progress'), progressId);
      const progressSnap = await getDoc(progressRef);
      
      if (progressSnap.exists()) {
        const progress: any = progressSnap.data();
        progressData.push({ lessonId: lesson.lessonId, ...progress });
        
        if (progress.completed) {
          completedLessons++;
        }
      }
    }
    
    const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    
    return {
      success: true,
      data: {
        completedLessons,
        totalLessons,
        progressPercentage,
        progressData,
        lastAccessed: new Date()
      }
    };
  } catch (error) {
    console.error('Error getting user course progress:', error);
    return { success: false, error: error.message };
  }
}

// Check if user can access lesson (drip content)
export async function canAccessLesson(userId: string, lessonId: string, purchaseDate: Date) {
  try {
    // Get the lesson
    const lessonResult = await getLesson(lessonId);
    
    if (!lessonResult.success) {
      return { success: false, error: lessonResult.error };
    }
    
    const lesson: any = lessonResult.data;
    
    // If no drip days, user can access immediately
    if (!lesson.dripDays) {
      return { success: true, canAccess: true };
    }
    
    // Calculate unlock date
    const unlockDate = new Date(purchaseDate);
    unlockDate.setDate(unlockDate.getDate() + lesson.dripDays);
    
    // Check if current date is after unlock date
    const now = new Date();
    const canAccess = now >= unlockDate;
    
    return { success: true, canAccess: canAccess, unlockDate: unlockDate };
  } catch (error) {
    console.error('Error checking lesson access:', error);
    return { success: false, error: error.message };
  }
}

// Generate course certificate
export async function generateCourseCertificate(userId: string, courseId: string, userData: any, courseData: any) {
  try {
    // Generate certificate ID
    const certificateId = `${userId}_${courseId}_${Date.now()}`;
    
    // In a real implementation, you would generate a PDF certificate using a service like Cloudinary
    // For now, we'll create a mock certificate URL
    const certificateUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/certificates/${certificateId}`;
    
    // Save certificate record to database
    const certificateRef = doc(collection(db, 'certificates'), certificateId);
    await setDoc(certificateRef, {
      certificateId: certificateId,
      userId: userId,
      courseId: courseId,
      issuedAt: new Date(),
      userData: userData,
      courseData: courseData
    });
    
    return { success: true, certificateUrl: certificateUrl, certificateId: certificateId };
  } catch (error) {
    console.error('Error generating course certificate:', error);
    return { success: false, error: error.message };
  }
}

// Get user certificates
export async function getUserCertificates(userId: string) {
  try {
    const certificatesQuery = query(
      collection(db, 'certificates'),
      where('userId', '==', userId)
    );
    
    const certificatesSnapshot = await getDocs(certificatesQuery);
    const certificates: any[] = [];
    
    certificatesSnapshot.forEach((doc) => {
      certificates.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: certificates };
  } catch (error) {
    console.error('Error getting user certificates:', error);
    return { success: false, error: error.message };
  }
}