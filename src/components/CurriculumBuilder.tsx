"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CourseCurriculum, Lesson } from "@/lib/types";

const lessonFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.enum(["video", "text", "quiz", "download"]),
  content: z.string().optional(),
  videoUrl: z.string().optional(),
  downloadUrl: z.string().optional(),
  dripDays: z.number().optional(),
});

type LessonFormValues = z.infer<typeof lessonFormSchema>;

interface CurriculumBuilderProps {
  curriculum: CourseCurriculum[];
  onChange: (curriculum: CourseCurriculum[]) => void;
}

export function CurriculumBuilder({
  curriculum,
  onChange,
}: CurriculumBuilderProps) {
  const [sections, setSections] = useState<CourseCurriculum[]>(
    curriculum || []
  );
  const [editingLesson, setEditingLesson] = useState<{
    sectionIndex: number;
    lessonIndex: number;
  } | null>(null);
  const [lessonForm] = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: "",
      type: "text",
      content: "",
      videoUrl: "",
      downloadUrl: "",
      dripDays: 0,
    },
  });

  const addSection = () => {
    const newSection: CourseCurriculum = {
      id: uuidv4(),
      title: `Section ${sections.length + 1}`,
      lessons: [],
    };
    const newSections = [...sections, newSection];
    setSections(newSections);
    onChange(newSections);
  };

  const updateSectionTitle = (index: number, title: string) => {
    const newSections = [...sections];
    newSections[index].title = title;
    setSections(newSections);
    onChange(newSections);
  };

  const removeSection = (index: number) => {
    const newSections = sections.filter((_, i) => i !== index);
    setSections(newSections);
    onChange(newSections);
  };

  const addLesson = (sectionIndex: number) => {
    setEditingLesson({ sectionIndex, lessonIndex: -1 });
    lessonForm.reset({
      title: "",
      type: "text",
      content: "",
      videoUrl: "",
      downloadUrl: "",
      dripDays: 0,
    });
  };

  const editLesson = (sectionIndex: number, lessonIndex: number) => {
    const lesson = sections[sectionIndex].lessons[lessonIndex];
    setEditingLesson({ sectionIndex, lessonIndex });
    lessonForm.reset({
      title: lesson.title,
      type: lesson.type,
      content: lesson.content || "",
      videoUrl: lesson.videoUrl || "",
      downloadUrl: lesson.downloadUrl || "",
      dripDays: lesson.dripDays || 0,
    });
  };

  const removeLesson = (sectionIndex: number, lessonIndex: number) => {
    const newSections = [...sections];
    newSections[sectionIndex].lessons = newSections[
      sectionIndex
    ].lessons.filter((_, i) => i !== lessonIndex);
    setSections(newSections);
    onChange(newSections);
  };

  const saveLesson = (data: LessonFormValues) => {
    if (!editingLesson) return;

    const newSections = [...sections];
    const newLesson: Lesson = {
      id:
        editingLesson.lessonIndex === -1
          ? uuidv4()
          : newSections[editingLesson.sectionIndex].lessons[
              editingLesson.lessonIndex
            ].id,
      title: data.title,
      type: data.type,
      content: data.content,
      videoUrl: data.videoUrl,
      downloadUrl: data.downloadUrl,
      dripDays: data.dripDays,
    };

    if (editingLesson.lessonIndex === -1) {
      // Add new lesson
      newSections[editingLesson.sectionIndex].lessons.push(newLesson);
    } else {
      // Update existing lesson
      newSections[editingLesson.sectionIndex].lessons[
        editingLesson.lessonIndex
      ] = newLesson;
    }

    setSections(newSections);
    onChange(newSections);
    setEditingLesson(null);
    lessonForm.reset();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h3 className="text-lg font-medium">Course Curriculum</h3>
        <Button onClick={addSection} variant="outline">
          Add Section
        </Button>
      </div>

      {sections.map((section, sectionIndex) => (
        <div key={section.id} className="rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between">
            <Input
              value={section.title}
              onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
              className="text-lg font-semibold"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => removeSection(sectionIndex)}
            >
              Remove
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {section.lessons.map((lesson, lessonIndex) => (
              <div
                key={lesson.id}
                className="flex items-center justify-between rounded bg-muted p-2"
              >
                <div>
                  <span className="font-medium">{lesson.title}</span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    ({lesson.type})
                  </span>
                  {lesson.dripDays && lesson.dripDays > 0 && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      (Drip: {lesson.dripDays} days)
                    </span>
                  )}
                </div>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => editLesson(sectionIndex, lessonIndex)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeLesson(sectionIndex, lessonIndex)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => addLesson(sectionIndex)}
            >
              Add Lesson
            </Button>
          </div>
        </div>
      ))}

      {editingLesson && (
        <div className="rounded-lg border bg-card p-4">
          <h4 className="text-lg font-medium">
            {editingLesson.lessonIndex === -1 ? "Add Lesson" : "Edit Lesson"}
          </h4>

          <Form {...lessonForm}>
            <form
              onSubmit={lessonForm.handleSubmit(saveLesson)}
              className="mt-4 space-y-4"
            >
              <FormField
                control={lessonForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter lesson title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={lessonForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Type</FormLabel>
                    <FormControl>
                      <select
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        {...field}
                      >
                        <option value="text">Text</option>
                        <option value="video">Video</option>
                        <option value="quiz">Quiz</option>
                        <option value="download">Download</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {lessonForm.watch("type") === "text" && (
                <FormField
                  control={lessonForm.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter lesson content"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {lessonForm.watch("type") === "video" && (
                <FormField
                  control={lessonForm.control}
                  name="videoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Video URL</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter video URL" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {lessonForm.watch("type") === "download" && (
                <FormField
                  control={lessonForm.control}
                  name="downloadUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Download URL</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter download URL" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={lessonForm.control}
                name="dripDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Drip Days (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Days after purchase to unlock"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingLesson(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingLesson.lessonIndex === -1
                    ? "Add Lesson"
                    : "Save Lesson"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
