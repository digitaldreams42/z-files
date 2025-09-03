// Course progress service
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Track lesson progress
export async function trackLessonProgress(
  userId: string,
  lessonId: string,
  progressData: any
) {
  try {
    const progressId = `${userId}_${lessonId}`;
    const progressRef = doc(collection(db, "lesson_progress"), progressId);

    const progress = {
      progressId: progressId,
      userId: userId,
      lessonId: lessonId,
      ...progressData,
      updatedAt: new Date(),
      createdAt: progressData.createdAt || new Date(),
    };

    await setDoc(progressRef, progress, { merge: true });

    return { success: true, progressId: progressId };
  } catch (error) {
    console.error("Error tracking lesson progress:", error);
    return { success: false, error: error.message };
  }
}

// Get user progress for course
export async function getUserCourseProgress(userId: string, courseId: string) {
  try {
    // Get all lessons for the course
    const lessonsQuery = query(
      collection(db, "lessons"),
      where("courseId", "==", courseId)
    );

    const lessonsSnapshot = await getDocs(lessonsQuery);
    const totalLessons = lessonsSnapshot.size;

    // Get user progress for each lesson
    let completedLessons = 0;
    const progressData: any[] = [];

    for (const lessonDoc of lessonsSnapshot.docs) {
      const lesson: any = { id: lessonDoc.id, ...lessonDoc.data() };
      const progressId = `${userId}_${lesson.id}`;
      const progressRef = doc(db, "lesson_progress", progressId);
      const progressSnap = await getDoc(progressRef);

      if (progressSnap.exists()) {
        const progress: any = progressSnap.data();
        progressData.push({ lessonId: lesson.id, ...progress });

        if (progress.completed) {
          completedLessons++;
        }
      }
    }

    const progressPercentage =
      totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    return {
      success: true,
      data: {
        completedLessons,
        totalLessons,
        progressPercentage,
        progressData,
        lastAccessed: new Date(),
      },
    };
  } catch (error) {
    console.error("Error getting user course progress:", error);
    return { success: false, error: error.message };
  }
}

// Generate course certificate
export async function generateCourseCertificate(
  userId: string,
  courseId: string,
  userData: any,
  courseData: any
) {
  try {
    // Generate certificate ID
    const certificateId = `${userId}_${courseId}_${Date.now()}`;

    // In a real implementation, you would generate a PDF certificate using a service like Cloudinary
    // For now, we'll create a mock certificate URL
    const certificateUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/certificates/${certificateId}`;

    // Save certificate record to database
    const certificateRef = doc(collection(db, "certificates"), certificateId);
    await setDoc(certificateRef, {
      certificateId: certificateId,
      userId: userId,
      courseId: courseId,
      issuedAt: new Date(),
      userData: userData,
      courseData: courseData,
    });

    return {
      success: true,
      certificateUrl: certificateUrl,
      certificateId: certificateId,
    };
  } catch (error) {
    console.error("Error generating course certificate:", error);
    return { success: false, error: error.message };
  }
}

export default {
  trackLessonProgress,
  getUserCourseProgress,
  generateCourseCertificate,
};
