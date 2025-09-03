"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { getCourse, getLessonProgress } from "@/lib/firestore";
import { updateLessonProgress } from "@/lib/firestore";
import { Course, Lesson, LessonProgress } from "@/lib/types";

export default function CoursePlayer() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [lessonProgress, setLessonProgress] = useState<
    Record<string, LessonProgress>
  >({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId && currentUser) {
      fetchCourse();
    }
  }, [courseId, currentUser]);

  const fetchCourse = async () => {
    if (!courseId || !currentUser) return;

    try {
      // Fetch course data
      // In a real implementation, this would come from Firestore
      // For now, we'll create mock data
      const mockCourse: Course = {
        id: courseId,
        title: "Introduction to Web Development",
        description: "Learn the fundamentals of web development",
        thumbnail: "/placeholder-course.jpg",
        curriculum: [
          {
            id: "section1",
            title: "HTML Basics",
            lessons: [
              {
                id: "lesson1",
                title: "Introduction to HTML",
                type: "text",
                content:
                  "HTML is the standard markup language for documents designed to be displayed in a web browser.",
              },
              {
                id: "lesson2",
                title: "HTML Elements",
                type: "text",
                content: "HTML elements are the building blocks of HTML pages.",
              },
            ],
          },
          {
            id: "section2",
            title: "CSS Styling",
            lessons: [
              {
                id: "lesson3",
                title: "Introduction to CSS",
                type: "text",
                content:
                  "CSS is a stylesheet language used to describe the presentation of a document written in HTML.",
              },
            ],
          },
        ],
      };

      setCourse(mockCourse);

      // Fetch lesson progress
      // In a real implementation, this would come from Firestore
      // For now, we'll create mock progress
      const mockProgress: Record<string, LessonProgress> = {
        lesson1: { completed: true, timestamp: new Date() },
        lesson2: { completed: false, timestamp: null },
        lesson3: { completed: false, timestamp: null },
      };

      setLessonProgress(mockProgress);
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setLoading(false);
    }
  };

  const markLessonComplete = async () => {
    if (!course || !currentUser) return;

    const currentLesson =
      course.curriculum[currentSectionIndex].lessons[currentLessonIndex];

    try {
      // Update progress in Firestore
      // In a real implementation, this would be an actual Firestore call
      // await updateLessonProgress(currentUser.uid, currentLesson.id, { completed: true, timestamp: new Date() });

      // Update local state
      setLessonProgress((prev) => ({
        ...prev,
        [currentLesson.id]: { completed: true, timestamp: new Date() },
      }));

      // Move to next lesson if available
      goToNextLesson();
    } catch (error) {
      console.error("Error marking lesson complete:", error);
    }
  };

  const goToNextLesson = () => {
    if (!course) return;

    const currentSection = course.curriculum[currentSectionIndex];

    if (currentLessonIndex < currentSection.lessons.length - 1) {
      // Move to next lesson in same section
      setCurrentLessonIndex((prev) => prev + 1);
    } else if (currentSectionIndex < course.curriculum.length - 1) {
      // Move to first lesson of next section
      setCurrentSectionIndex((prev) => prev + 1);
      setCurrentLessonIndex(0);
    }
  };

  const goToPreviousLesson = () => {
    if (currentLessonIndex > 0) {
      // Move to previous lesson in same section
      setCurrentLessonIndex((prev) => prev - 1);
    } else if (currentSectionIndex > 0) {
      // Move to last lesson of previous section
      const prevSectionIndex = currentSectionIndex - 1;
      const prevSection = course?.curriculum[prevSectionIndex];
      if (prevSection) {
        setCurrentSectionIndex(prevSectionIndex);
        setCurrentLessonIndex(prevSection.lessons.length - 1);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Course Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested course does not exist.
          </p>
          <Button
            onClick={() => router.push("/dashboard/library")}
            className="mt-4"
          >
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  const currentSection = course.curriculum[currentSectionIndex];
  const currentLesson = currentSection.lessons[currentLessonIndex];

  // Calculate overall progress
  const totalLessons = course.curriculum.reduce(
    (total, section) => total + section.lessons.length,
    0
  );
  const completedLessons = Object.values(lessonProgress).filter(
    (progress) => progress.completed
  ).length;
  const progressPercentage =
    totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{course.title}</h1>
        <p className="mt-2 text-gray-600">{course.description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Course Progress</span>
          <span className="text-sm font-medium">
            {Math.round(progressPercentage)}%
          </span>
        </div>
        <Progress value={progressPercentage} className="mt-2" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Curriculum Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Curriculum</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {course.curriculum.map((section, sectionIdx) => (
                  <div key={section.id}>
                    <h3 className="font-semibold">{section.title}</h3>
                    <div className="ml-4 mt-2 space-y-2">
                      {section.lessons.map((lesson, lessonIdx) => {
                        const isCurrent =
                          sectionIdx === currentSectionIndex &&
                          lessonIdx === currentLessonIndex;
                        const isCompleted =
                          lessonProgress[lesson.id]?.completed;

                        return (
                          <div
                            key={lesson.id}
                            className={`flex cursor-pointer items-center rounded p-2 ${
                              isCurrent
                                ? "bg-primary text-primary-foreground"
                                : isCompleted
                                  ? "bg-green-100 text-green-800"
                                  : "hover:bg-muted"
                            }`}
                            onClick={() => {
                              setCurrentSectionIndex(sectionIdx);
                              setCurrentLessonIndex(lessonIdx);
                            }}
                          >
                            <div
                              className={`mr-2 h-4 w-4 rounded-full border ${
                                isCompleted
                                  ? "bg-green-500"
                                  : isCurrent
                                    ? "bg-primary-foreground"
                                    : "bg-white"
                              }`}
                            ></div>
                            <span className="text-sm">{lesson.title}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lesson Content */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{currentLesson.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {currentLesson.type === "text" && (
                <div className="prose max-w-none">
                  <p>{currentLesson.content}</p>
                </div>
              )}

              {currentLesson.type === "video" && (
                <div className="aspect-video w-full bg-black">
                  {currentLesson.videoUrl ? (
                    <iframe
                      src={currentLesson.videoUrl}
                      className="h-full w-full"
                      title={currentLesson.title}
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <div className="flex h-full items-center justify-center text-white">
                      Video content would appear here
                    </div>
                  )}
                </div>
              )}

              {currentLesson.type === "quiz" && (
                <div className="space-y-4">
                  <p>Quiz content would appear here</p>
                  {/* Quiz implementation would go here */}
                </div>
              )}

              {currentLesson.type === "download" && (
                <div className="space-y-4">
                  <p>Downloadable content would appear here</p>
                  <Button>Download Resource</Button>
                </div>
              )}

              <div className="mt-8 flex justify-between">
                <Button
                  onClick={goToPreviousLesson}
                  disabled={
                    currentSectionIndex === 0 && currentLessonIndex === 0
                  }
                  variant="outline"
                >
                  Previous
                </Button>

                {lessonProgress[currentLesson.id]?.completed ? (
                  <Button disabled className="bg-green-500 hover:bg-green-600">
                    Completed
                  </Button>
                ) : (
                  <Button onClick={markLessonComplete}>Mark Complete</Button>
                )}

                <Button
                  onClick={goToNextLesson}
                  disabled={
                    currentSectionIndex === course.curriculum.length - 1 &&
                    currentLessonIndex === currentSection.lessons.length - 1
                  }
                  variant="outline"
                >
                  Next
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
