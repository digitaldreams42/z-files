// Next.js API route for handling course progress
import { NextRequest, NextResponse } from "next/server";

import { CourseService } from "@/lib/course/course.service";
import { auth } from "@/lib/firebase";

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Parse request body
    const body = await req.json();
    const { courseId, lessonId, completed } = body;

    if (!courseId || !lessonId) {
      return NextResponse.json(
        { error: "Course ID and lesson ID are required" },
        { status: 400 }
      );
    }

    // Get current progress
    let progress = await CourseService.getUserCourseProgress(userId, courseId);

    if (!progress) {
      // Create new progress if it doesn't exist
      progress = await CourseService.recordProgress({
        userId,
        courseId,
        completedLessons: [],
        currentLessonId: lessonId,
      });
    }

    // Update progress based on completion status
    let completedLessons = [...progress.completedLessons];

    if (completed && !completedLessons.includes(lessonId)) {
      // Add lesson to completed lessons
      completedLessons.push(lessonId);
    } else if (!completed && completedLessons.includes(lessonId)) {
      // Remove lesson from completed lessons
      completedLessons = completedLessons.filter((id) => id !== lessonId);
    }

    // Update progress
    const updatedProgress = await CourseService.recordProgress({
      userId,
      courseId,
      completedLessons,
      currentLessonId: lessonId,
    });

    // Check if course is completed (all lessons completed)
    const lessons = await CourseService.getCourseLessons(courseId);
    const isCourseCompleted =
      lessons.length > 0 &&
      lessons.every((lesson) =>
        updatedProgress.completedLessons.includes(lesson.id)
      );

    // If course is completed and not already marked as such, generate certificate
    if (isCourseCompleted && !progress.completedAt) {
      await CourseService.recordProgress({
        userId,
        courseId,
        completedLessons: updatedProgress.completedLessons,
        completedAt: new Date(),
        // In a real implementation, you would also generate and store a certificate URL
      });
    }

    return NextResponse.json({
      progress: updatedProgress,
      completionPercentage: await CourseService.getCourseCompletionPercentage(
        userId,
        courseId
      ),
    });
  } catch (error) {
    console.error("Course progress update error:", error);
    return NextResponse.json(
      { error: "Failed to update course progress" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Get course ID from query parameters
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(
        { error: "Course ID is required" },
        { status: 400 }
      );
    }

    // Get user's progress for this course
    const progress = await CourseService.getUserCourseProgress(
      userId,
      courseId
    );

    if (!progress) {
      return NextResponse.json({ progress: null, completionPercentage: 0 });
    }

    return NextResponse.json({
      progress,
      completionPercentage: await CourseService.getCourseCompletionPercentage(
        userId,
        courseId
      ),
    });
  } catch (error) {
    console.error("Course progress fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch course progress" },
      { status: 500 }
    );
  }
}
