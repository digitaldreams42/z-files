// Next.js API route for handling course progress
import { NextRequest, NextResponse } from "next/server";

import { CourseProgressService } from "@/lib/course/course-progress.service";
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
    const {
      action,
      courseId,
      lessonId,
      completed,
      timeSpent,
      quizId,
      answers,
      score,
      maxScore,
    } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "enroll":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const progress = await CourseProgressService.enrollUserInCourse(
          userId,
          courseId
        );
        return NextResponse.json(progress);

      case "updateLesson":
        if (!courseId || !lessonId) {
          return NextResponse.json(
            { error: "Course ID and lesson ID are required" },
            { status: 400 }
          );
        }

        const updatedProgress =
          await CourseProgressService.updateLessonProgress(
            userId,
            courseId,
            lessonId,
            completed,
            timeSpent
          );

        return NextResponse.json(updatedProgress);

      case "recordQuiz":
        if (
          !courseId ||
          !lessonId ||
          !quizId ||
          !answers ||
          score === undefined ||
          maxScore === undefined
        ) {
          return NextResponse.json(
            {
              error:
                "Course ID, lesson ID, quiz ID, answers, score, and maxScore are required",
            },
            { status: 400 }
          );
        }

        const attempt = await CourseProgressService.recordQuizAttempt(
          userId,
          courseId,
          lessonId,
          quizId,
          answers,
          score,
          maxScore
        );

        return NextResponse.json(attempt);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Course progress operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform course progress operation" },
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

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const courseId = searchParams.get("courseId");
    const lessonId = searchParams.get("lessonId");
    const quizId = searchParams.get("quizId");

    switch (action) {
      case "progress":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const progress = await CourseProgressService.getUserCourseProgress(
          userId,
          courseId
        );
        return NextResponse.json(progress || {});

      case "courses":
        const coursesProgress =
          await CourseProgressService.getUserCoursesProgress(userId);
        return NextResponse.json(coursesProgress);

      case "quizAttempts":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const quizAttempts = await CourseProgressService.getUserQuizAttempts(
          userId,
          courseId,
          lessonId || undefined
        );

        return NextResponse.json(quizAttempts);

      case "certificate":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const certificate =
          await CourseProgressService.getUserCourseCertificate(
            userId,
            courseId
          );
        return NextResponse.json(certificate || {});

      case "certificates":
        const certificates =
          await CourseProgressService.getUserCertificates(userId);
        return NextResponse.json(certificates);

      case "stats":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const stats =
          await CourseProgressService.getCourseProgressStats(courseId);
        return NextResponse.json(stats);

      case "lessonStats":
        if (!courseId || !lessonId) {
          return NextResponse.json(
            { error: "Course ID and lesson ID are required" },
            { status: 400 }
          );
        }

        const lessonStats =
          await CourseProgressService.getLessonCompletionStats(
            courseId,
            lessonId
          );
        return NextResponse.json(lessonStats);

      case "timeSpent":
        if (!courseId) {
          return NextResponse.json(
            { error: "Course ID is required" },
            { status: 400 }
          );
        }

        const timeSpent = await CourseProgressService.getUserCourseTimeSpent(
          userId,
          courseId
        );
        return NextResponse.json({ timeSpent });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Course progress fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch course progress data" },
      { status: 500 }
    );
  }
}
