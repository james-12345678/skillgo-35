import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { useCourses } from "@/hooks/use-courses";
import { Briefcase, PlusCircle, Users, Rocket, Calendar, BookOpen, Target, FileText, Link as LinkIcon, Upload, CheckCircle2, Loader2 } from "lucide-react";
import BackButton from "@/components/BackButton";

const Projects = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("assigned");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { courses, loading: coursesLoading } = useCourses();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    duration: "",
    courseId: "",
    goal: "",
    link: "",
    acceptedTerms: false,
  });
  const [file, setFile] = useState<File | null>(null);
  const [courseInfo, setCourseInfo] = useState<{ id: number; name: string } | null>(null);
  const [isCourseFetching, setIsCourseFetching] = useState(false);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "create") {
      setActiveTab("create");
    }
  }, [searchParams]);

  // Update courseInfo when formData.courseId changes via selection
  useEffect(() => {
    if (!formData.courseId) {
      setCourseInfo(null);
      return;
    }
    const selectedCourse = courses.find(c => String(c.adultCourseId) === String(formData.courseId));
    if (selectedCourse) {
      setCourseInfo({ id: selectedCourse.adultCourseId, name: selectedCourse.title });
    }
  }, [formData.courseId, courses]);

  // Validation logic
  useEffect(() => {
    const { acceptedTerms, link, name, duration, goal, courseId } = formData;
    const hasFileOrLink = (file !== null) || (link.trim() !== "");
    const hasRequiredFields = name.trim() !== "" && duration.trim() !== "" && goal.trim() !== "" && courseId !== "";
    setIsSubmitDisabled(!(acceptedTerms && hasFileOrLink && hasRequiredFields));
  }, [formData, file]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    // Map UI IDs to form data keys
    const keyMap: Record<string, string> = {
      "project-name": "name",
      "duration": "duration",
      "goal": "goal",
      "project-link": "link",
    };
    const key = keyMap[id];
    if (key) {
      setFormData(prev => ({ ...prev, [key]: value }));
    }
  };

  const handleCourseSelect = (value: string) => {
    setFormData(prev => ({ ...prev, courseId: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Extension validation
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];
    const fileExtension = selectedFile.name.toLowerCase().substring(selectedFile.name.lastIndexOf("."));
    if (!allowedExtensions.includes(fileExtension)) {
      toast({
        title: "Invalid file type",
        description: "Allowed extensions are .jpg, .jpeg, .png, .pdf",
        variant: "destructive",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFile(null);
      return;
    }

    // Size validation (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      toast({
        title: "File too large",
        description: "Maximum file size is 5MB",
        variant: "destructive",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async () => {
    if (isSubmitDisabled || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const submitData = new FormData();
      submitData.append("Name", formData.name);
      submitData.append("Duration", formData.duration);
      submitData.append("CourseId", formData.courseId);
      submitData.append("Goal", formData.goal);
      submitData.append("AcceptedTerms", String(formData.acceptedTerms));

      if (formData.link) {
        submitData.append("Link", formData.link);
      }
      if (file) {
        submitData.append("File", file);
      }

      const response = await apiFetch("https://skillgo.africa/staging/api/projects", {
        method: "POST",
        body: submitData,
        // Don't set Content-Type header when using FormData so the browser sets it with boundary
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Project started successfully!",
        });
        // Reset form or navigate
        setFormData({
          name: "",
          duration: "",
          courseId: "",
          goal: "",
          link: "",
          acceptedTerms: false,
        });
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setActiveTab("assigned");
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast({
          title: "Failed to start project",
          description: errorData.message || "An error occurred while creating the project.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error submitting project:", error);
      toast({
        title: "Error",
        description: "A network error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-0 -mt-4 sm:-mt-12 overflow-x-hidden w-full">
      {/* Header Area */}
      <div className="bg-slate-50/50 border-b border-slate-100 rounded-3xl p-6 sm:p-12 mb-10 relative">
        <div className="absolute top-2 left-2 sm:top-6 sm:left-6">
          <BackButton fallbackPath="/forensic-app" />
        </div>
        <div className="flex flex-col items-center text-center pt-8 sm:pt-0">
          <div className="mb-2 font-poppins">
            <span className="text-[10px] sm:text-xs font-black text-logo-gold uppercase tracking-widest font-poppins">Workbench</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 font-poppins">Projects</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Tabs List Area - Responsive layout */}
          <div className="w-full -mt-16 relative z-10 px-2 sm:px-0">
            <TabsList className="flex flex-col sm:flex-row w-full bg-white border border-slate-100 shadow-xl shadow-slate-200/50 rounded-2xl p-1.5 h-auto gap-1.5">
              <TabsTrigger
                value="assigned"
                className="w-full sm:flex-1 justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold data-[state=active]:bg-amber-400 data-[state=active]:text-slate-900 rounded-xl transition-all"
              >
                <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Assigned
              </TabsTrigger>
              <Link
                to="/verified-mentors"
                className="w-full sm:flex-1 flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all border border-transparent"
              >
                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Get a mentor
              </Link>
              <TabsTrigger
                value="create"
                className="w-full sm:flex-1 justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold data-[state=active]:bg-amber-400 data-[state=active]:text-slate-900 rounded-xl transition-all"
              >
                <PlusCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Verify your CV
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Content Area */}
          <div className="py-8 sm:py-12">
            <TabsContent value="assigned" className="mt-0 animate-in fade-in duration-500 outline-none">
              <Card className="border-dashed border-2 border-slate-100 bg-slate-50/30 shadow-none rounded-3xl">
                <CardContent className="flex flex-col items-center justify-center py-12 sm:py-20 text-center px-4">
                  <div className="p-3 sm:p-4 bg-white rounded-2xl shadow-sm mb-4">
                    <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-slate-200" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1 font-poppins text-sm sm:text-base">No assigned projects yet</h3>
                  <p className="text-slate-400 text-[11px] sm:text-sm max-w-[180px] sm:max-w-[200px] font-poppins mx-auto">When projects are assigned to you, they will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="create" className="mt-0 animate-in slide-in-from-right-4 fade-in duration-500 outline-none">
              <div className="max-w-2xl mx-auto">
                <Card className="border-slate-200 shadow-xl shadow-slate-200/40 rounded-3xl overflow-hidden border-t-4 border-t-logo-teal">
                  <CardHeader className="text-center pb-2 pt-6 sm:pt-10 bg-slate-50/50 font-poppins px-4">
                    <CardTitle className="text-lg sm:text-2xl font-bold text-slate-900 flex items-center justify-center gap-2 font-poppins">
                      <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-logo-teal" />
                      Start a new project
                    </CardTitle>
                    <CardDescription className="text-[11px] sm:text-sm text-slate-500 mt-2 font-poppins px-4">
                      Define your project goals and track your thinking process.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 sm:p-8 md:p-10 space-y-6 sm:space-y-8">
                    <div className="space-y-4 sm:space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="project-name" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                          <FileText className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          Project Name
                        </Label>
                        <Input
                          id="project-name"
                          placeholder="e.g. Market Entry Analysis"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="duration" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Duration
                          </Label>
                          <Input
                            id="duration"
                            placeholder="e.g. 4 weeks"
                            value={formData.duration}
                            onChange={handleInputChange}
                            className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="course-id" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <BookOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Select Course
                          </Label>
                          <Select
                            value={formData.courseId}
                            onValueChange={handleCourseSelect}
                            disabled={coursesLoading}
                          >
                            <SelectTrigger className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base bg-white">
                              {coursesLoading ? (
                                <div className="flex items-center gap-2">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span>Loading courses...</span>
                                </div>
                              ) : (
                                <SelectValue placeholder="Choose a course" />
                              )}
                            </SelectTrigger>
                            <SelectContent className="max-h-60">
                              {courses.map((course) => (
                                <SelectItem key={course.adultCourseId} value={String(course.adultCourseId)}>
                                  {course.title}
                                </SelectItem>
                              ))}
                              {courses.length === 0 && !coursesLoading && (
                                <p className="p-2 text-xs text-slate-500 text-center">No courses found</p>
                              )}
                            </SelectContent>
                          </Select>
                          {!coursesLoading && courseInfo && (
                            <p className="text-[10px] text-logo-teal font-medium flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              ID: {courseInfo.id} - {courseInfo.name}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="goal" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                          <Target className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          Project Goal
                        </Label>
                        <Textarea
                          id="goal"
                          placeholder="What exactly do you want to achieve?"
                          value={formData.goal}
                          onChange={handleInputChange}
                          className="min-h-[100px] sm:min-h-[120px] border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-2">
                        <div className="space-y-2">
                          <Label htmlFor="project-link" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <LinkIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Project Link
                          </Label>
                          <Input
                            id="project-link"
                            placeholder="https://github.com/..."
                            value={formData.link}
                            onChange={handleInputChange}
                            className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="project-file" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <Upload className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Upload Evidence
                          </Label>
                          <div className="relative group">
                            <Input
                              id="project-file"
                              type="file"
                              ref={fileInputRef}
                              onChange={handleFileChange}
                              className="hidden"
                              accept=".jpg,.jpeg,.png,.pdf"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => fileInputRef.current?.click()}
                              className={`w-full h-10 sm:h-12 border-slate-200 rounded-xl flex items-center justify-between px-4 transition-all hover:border-logo-teal/50 ${file ? 'bg-logo-teal/5 border-logo-teal/30' : 'bg-white'}`}
                            >
                              <span className={`text-[10px] sm:text-sm truncate pr-2 ${file ? 'text-logo-teal font-medium' : 'text-slate-400'}`}>
                                {file ? file.name : "Choose file (JPG, PNG, PDF)"}
                              </span>
                              {file ? <CheckCircle2 className="h-4 w-4 text-logo-teal flex-shrink-0" /> : <Upload className="h-4 w-4 text-slate-300 flex-shrink-0" />}
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 pt-2">
                        <Checkbox
                          id="terms"
                          checked={formData.acceptedTerms}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, acceptedTerms: !!checked }))}
                          className="mt-1 data-[state=checked]:bg-logo-teal data-[state=checked]:border-logo-teal"
                        />
                        <div className="grid gap-1.5 leading-none">
                          <label
                            htmlFor="terms"
                            className="text-[11px] sm:text-xs font-medium text-slate-600 cursor-pointer"
                          >
                            I accept the terms and conditions for project verification
                          </label>
                          <p className="text-[9px] sm:text-[10px] text-slate-400">
                            By starting this project, you agree to provide authentic evidence of your work.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-center">
                      <Button
                        onClick={handleSubmit}
                        disabled={isSubmitDisabled || isSubmitting}
                        className={`w-full sm:w-auto font-bold py-5 sm:py-7 px-8 sm:px-12 rounded-2xl shadow-lg transition-all text-xs sm:text-base h-auto ${
                          isSubmitDisabled || isSubmitting
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                            : "bg-logo-gold hover:bg-logo-gold/90 text-white shadow-logo-gold/20 hover:-translate-y-1 active:translate-y-0"
                        }`}
                      >
                        {isSubmitting ? "Processing..." : "Verify CV & Begin Audit"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default Projects;
