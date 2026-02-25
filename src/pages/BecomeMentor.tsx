import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { ArrowRight } from "lucide-react";

const BecomeMentor = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    specialization: "",
    course: "",
    experience: "",
    chargesPerMonth: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Send form data to backend
    console.log("Mentor form submitted:", formData);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      {/* Form Section */}
      <section className="py-6 sm:py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="mb-4 text-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                <span className="bg-gradient-to-br from-logo-gold to-logo-blue bg-clip-text text-transparent">
                  Become a Mentor
                </span>
              </h1>
              <p className="text-base text-foreground/70">
                Guide the next generation of AI professionals and earn while making an impact
              </p>
            </div>

            {submitted ? (
              <div className="text-center p-8 sm:p-10 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border-2 border-blue-200/30 dark:border-blue-800/30 shadow-lg">
                <h2 className="text-xl font-bold text-foreground mb-3">Thank You!</h2>
                <p className="text-sm text-foreground/70 mb-6">
                  We've received your application. Our team will review it and get back to you soon.
                </p>
                <Button
                  asChild
                  size="sm"
                  className="bg-gradient-to-r from-logo-gold to-logo-blue hover:from-logo-gold/90 hover:to-logo-blue/90 text-white text-xs"
                >
                  <Link to="/">Return Home</Link>
                </Button>
              </div>
            ) : (
              <div className="p-6 sm:p-8 rounded-2xl border border-logo-gold/20 bg-white dark:bg-slate-900 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-logo-gold/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-logo-blue/5 rounded-full blur-3xl" />

                <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground/80 ml-1">
                        Full Name
                      </label>
                      <Input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your full name"
                        required
                        className="w-full text-sm h-11 bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground/80 ml-1">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="your.email@example.com"
                        required
                        className="w-full text-sm h-11 bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground/80 ml-1">
                        Specialization
                      </label>
                      <Input
                        type="text"
                        name="specialization"
                        value={formData.specialization}
                        onChange={handleChange}
                        placeholder="e.g., AI, Machine Learning"
                        required
                        className="w-full text-sm h-11 bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-foreground/80 ml-1">
                        Course
                      </label>
                      <Input
                        type="text"
                        name="course"
                        value={formData.course}
                        onChange={handleChange}
                        placeholder="Specific course you'll mentor"
                        required
                        className="w-full text-sm h-11 bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground/80 ml-1">
                      Years of Experience & Background
                    </label>
                    <Textarea
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="e.g., 8+ years in software engineering, worked at leading tech companies..."
                      required
                      className="w-full text-sm resize-none min-h-[100px] bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground/80 ml-1">
                      Charges per Month ($)
                    </label>
                    <Input
                      type="number"
                      name="chargesPerMonth"
                      value={formData.chargesPerMonth}
                      onChange={handleChange}
                      placeholder="e.g., 100"
                      min="0"
                      step="0.01"
                      required
                      className="w-full text-sm h-11 bg-muted/30 border-none focus-visible:ring-logo-gold/50"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled
                    className="w-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold text-lg h-12 mt-4 cursor-not-allowed opacity-70"
                  >
                    Coming Soon
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BecomeMentor;
