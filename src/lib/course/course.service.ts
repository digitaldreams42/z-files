// Course service
import {
  collection,
  deleteDoc,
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

// Create course
export async function createCourse(courseData: any) {
  try {
    const courseId = uuidv4();
    const courseRef = doc(collection(db, "courses"), courseId);

    const course = {
      courseId: courseId,
      ...courseData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(courseRef, course);

    return { success: true, courseId: courseId };
  } catch (error) {
    console.error("Error creating course:", error);
    return { success: false, error: error.message };
  }
}

// Get course by ID
export async function getCourse(courseId: string) {
  try {
    const courseRef = doc(db, "courses", courseId);
    const courseSnap = await getDoc(courseRef);

    if (courseSnap.exists()) {
      return {
        success: true,
        data: { id: courseSnap.id, ...courseSnap.data() },
      };
    } else {
      return { success: false, error: "Course not found" };
    }
  } catch (error) {
    console.error("Error getting course:", error);
    return { success: false, error: error.message };
  }
}

// Update course
export async function updateCourse(courseId: string, courseData: any) {
  try {
    const courseRef = doc(db, "courses", courseId);
    await updateDoc(courseRef, {
      ...courseData,
      updatedAt: new Date(),
    });

    return { success: true, courseId: courseId };
  } catch (error) {
    console.error("Error updating course:", error);
    return { success: false, error: error.message };
  }
}

// Delete course
export async function deleteCourse(courseId: string) {
  try {
    const courseRef = doc(db, "courses", courseId);
    await deleteDoc(courseRef);

    return { success: true, courseId: courseId };
  } catch (error) {
    console.error("Error deleting course:", error);
    return { success: false, error: error.message };
  }
}

// Add lesson to course
export async function addLessonToCourse(courseId: string, lessonData: any) {
  try {
    const lessonId = uuidv4();
    const lessonRef = doc(collection(db, "lessons"), lessonId);

    const lesson = {
      lessonId: lessonId,
      courseId: courseId,
      ...lessonData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(lessonRef, lesson);

    return { success: true, lessonId: lessonId };
  } catch (error) {
    console.error("Error adding lesson to course:", error);
    return { success: false, error: error.message };
  }
}

// Get course lessons
export async function getCourseLessons(courseId: string) {
  try {
    const lessonsQuery = query(
      collection(db, "lessons"),
      where("courseId", "==", courseId),
      orderBy("order", "asc")
    );

    const lessonsSnapshot = await getDocs(lessonsQuery);
    const lessons: any[] = [];

    lessonsSnapshot.forEach((doc) => {
      lessons.push({ id: doc.id, ...doc.data() });
    });

    return { success: true, data: lessons };
  } catch (error) {
    console.error("Error getting course lessons:", error);
    return { success: false, error: error.message };
  }
}

export default {
  createCourse,
  getCourse,
  updateCourse,
  deleteCourse,
  addLessonToCourse,
  getCourseLessons,
};
