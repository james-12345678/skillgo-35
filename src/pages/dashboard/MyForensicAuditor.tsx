import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCourses } from "@/hooks/use-courses";
import { BookOpen, ChevronRight, Loader2 } from "lucide-react";

const DashboardHome = () => {
  const { user } = useAuth();
  const { courses, loading: coursesLoading } = useCourses();

  // Show a few featured courses
  const featuredCourses = courses.slice(0, 3);

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome back, {user?.name || 'User'}! ✨
        </h1>
        <p className="text-lg text-slate-500 leading-relaxed font-medium">
          Your education and experience counts. <span className="text-amber-600 font-semibold">SkillGo</span> <span className="text-slate-900">helps you prove it.</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link to="/forensic-app/projects">
            <Button className="bg-logo-gold hover:bg-logo-gold/90 px-8 py-6 text-base font-semibold">
              Prove your Projects
            </Button>
          </Link>
          <Link to="/forensic-app/courses">
            <Button variant="outline" className="px-8 py-6 text-base font-semibold">
              View All Courses
            </Button>
          </Link>
        </div>
      </div>

      {/* Available Courses Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-logo-teal" />
            Available Courses in Database
          </h2>
          <Link to="/forensic-app/courses" className="text-sm font-semibold text-logo-teal hover:underline flex items-center gap-1">
            See all
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coursesLoading ? (
            Array(3).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse border-slate-100">
                <div className="h-32 bg-slate-50" />
                <CardHeader className="p-4">
                  <div className="h-4 bg-slate-100 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-50 rounded w-1/2" />
                </CardHeader>
              </Card>
            ))
          ) : featuredCourses.length > 0 ? (
            featuredCourses.map((course) => (
              <Link key={course.id} to={`/forensic-app/courses`}>
                <Card className="overflow-hidden border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 h-full group">
                  <div className="h-32 bg-gradient-to-br from-logo-teal/5 to-logo-gold/5 flex items-center justify-center relative overflow-hidden">
                    <BookOpen className="h-12 w-12 text-logo-teal/20 transform group-hover:scale-110 transition-transform" />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-white/80 backdrop-blur-sm rounded text-[10px] font-bold text-slate-500 uppercase">
                      {course.faculty || 'Course'}
                    </div>
                  </div>
                  <CardHeader className="p-4">
                    <CardTitle className="text-sm line-clamp-1">{course.title}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2 mt-1">
                      {course.university || 'SkillGo Platform'}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))
          ) : (
            <Card className="col-span-full border-dashed border-2 border-slate-100 bg-slate-50/30">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-slate-400 text-sm">No courses found in the database.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/forensic-app/projects?tab=create">
          <Card className="overflow-hidden border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 h-full">
            <div className="aspect-video relative overflow-hidden bg-slate-50/50 flex items-center justify-center p-4">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fb63104c7fb8146029e2b62e8c49f2132%2F1c005996ecd34ceba27ca74e214603d9?format=webp&width=800&height=1200"
                alt="Your degree matters. Add evidence"
                className="object-contain w-full h-full transform hover:scale-110 transition-transform duration-300"
              />
            </div>
            <CardHeader className="p-4 text-center">
              <CardTitle className="text-sm">Your degree matters. Add evidence</CardTitle>
            </CardHeader>
          </Card>
        </Link>

        <Link to="/forensic-app/portfolio?project=1&expand=true">
          <Card className="overflow-hidden border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 h-full">
            <div className="aspect-video relative overflow-hidden bg-slate-50/50 flex items-center justify-center p-4">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fb63104c7fb8146029e2b62e8c49f2132%2F0083b08086af421a94906bb0ef488e7d?format=webp&width=800&height=1200"
                alt="Logic Integrity Audit"
                className="object-contain w-full h-full transform hover:scale-110 transition-transform duration-300"
              />
            </div>
            <CardHeader className="p-4 text-center">
              <CardTitle className="text-sm">Evidence recruiters can trust</CardTitle>
            </CardHeader>
          </Card>
        </Link>

        <Link to="/forensic-app/portfolio?tab=share">
          <Card className="overflow-hidden border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 h-full">
            <div className="aspect-video relative overflow-hidden bg-slate-50/50 flex items-center justify-center p-4">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fb63104c7fb8146029e2b62e8c49f2132%2F55f78b78b78a4b1d98f8ccd9918ce922?format=webp&width=800&height=1200"
                alt="Portfolio Dashboard"
                className="object-contain w-full h-full transform hover:scale-110 transition-transform duration-300"
              />
            </div>
            <CardHeader className="p-4 text-center">
              <CardTitle className="text-sm">Verified links, ready for your CV.</CardTitle>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default DashboardHome;
