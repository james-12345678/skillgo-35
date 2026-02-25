import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight, Check, Github, Zap } from "lucide-react";
import Footer from "@/components/Footer";

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-logo-gold/10 via-logo-blue/5 to-cyber-blue/8" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,theme(colors.border)_1px,transparent_1px),linear-gradient(to_bottom,theme(colors.border)_1px,transparent_1px)] bg-[size:6rem_4rem] opacity-10" />

        <div className="container relative mx-auto px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6">
              <span className="block mb-2">SkillGo:</span>
              <span className="bg-gradient-to-br from-logo-gold to-logo-blue bg-clip-text text-transparent px-2">
                The Evidence Economy
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-foreground/90 mb-3 leading-relaxed px-4 sm:px-0 font-light">
              Degrees are static. AI is moving. <span className="font-normal">Prove you're keeping up.</span>
            </p>
            <p className="mx-auto max-w-2xl text-sm sm:text-base text-foreground/70 mb-8 leading-relaxed px-4 sm:px-0 font-light">
              Built for final-year students and early-career professionals.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-8">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-logo-gold to-logo-blue hover:from-logo-gold/90 hover:to-logo-blue/90 text-white px-8 py-6 text-base font-bold shadow-lg w-full sm:w-auto"
              >
                <Link to={user ? "/forensic-app" : "/signin"} className="flex items-center justify-center">
                  {user ? "Go to Dashboard" : "Start Your Evidence Log"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="mt-12 max-w-2xl mx-auto">
              <div className="p-8 rounded-lg bg-gradient-to-r from-logo-gold/10 to-logo-blue/10 border-2 border-logo-gold/30 hover:border-logo-gold/50 transition-all">
                <div className="inline-block mb-4 px-3 py-1 bg-gradient-to-r from-logo-gold to-logo-blue rounded-full">
                  <span className="text-sm font-semibold text-white">For Career Mentors</span>
                </div>
                <p className="text-sm sm:text-base text-foreground mb-4 leading-relaxed font-light">
                  Eliminate the Guesswork. See exactly where your mentee is stuck with real-time thought-process data.
                </p>
                <Link
                  to="/become-a-mentor"
                  className="inline-flex items-center justify-center px-6 py-2 bg-gradient-to-r from-logo-gold to-logo-blue hover:from-logo-gold/90 hover:to-logo-blue/90 text-white font-semibold rounded-md transition-all hover:shadow-lg"
                >
                  Become a Mentor
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <div className="mt-3 p-2 rounded bg-blue-900/30 border border-blue-900/50">
                  <p className="text-sm text-foreground font-medium">
                    Requirement: <a href="https://www.coursera.org/specializations/ai-essentials-google?utm_medium=sem&utm_source=gg&utm_campaign=b2c_emea_ai-essentials-google_google_ftcof_specializations_cx_dr_bau_gg_sem_pr_s4_en_m_hyb_25-06_x&campaignid=22673258308&adgroupid=183606689209&device=c&keyword=google%20ai%20classes&matchtype=p&network=g&devicemodel=&creativeid=757888679997&assetgroupid=&targetid=aud-2264666221430:kwd-1653824491583&extensionid=&placement=&gad_source=1&gad_campaignid=22673258308&gbraid=0AAAAADdKX6Y4fyc_K_AFsFhTCSFz6_MW1&gclid=Cj0KCQiA-YvMBhDtARIsAHZuUzIbrmpjwuxdzIKa5io9D4gtSqm403FSxLAVx4jOnZC8Aqy5QtyvI5gaAsQOEALw_wcB" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline">Google AI certified</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Growth Paths Section */}
      <section className="py-16 sm:py-24 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-3">
              Choose Your Growth Path
            </h2>
            <p className="text-center text-foreground/60 text-sm mb-12 max-w-2xl mx-auto">
              Whether you want to build evidence on your own or get expert guidance, SkillGo tracks your thinking every step of the way.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-4xl mx-auto">
              {/* Card 1 - Self-Paced Track */}
              <Card className="border border-logo-gold/20 bg-blue-50/30 dark:bg-blue-950/10 overflow-hidden flex flex-col h-full shadow-lg">
                <CardContent className="p-6 sm:p-8 flex-1 flex flex-col">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">The Self-Paced Track</h3>
                    <p className="text-xs text-foreground/70 mb-3 font-medium">Independent Evidence</p>
                    <div className="mb-2">
                      <span className="text-xl font-bold text-logo-gold">250 shillings</span>
                    </div>
                    <span className="inline-block text-xs font-semibold text-logo-gold bg-logo-gold/10 px-3 py-1 rounded-full">
                      per project
                    </span>
                  </div>

                  <p className="text-sm text-foreground/80 text-center mb-5 leading-relaxed">Best for those who want to prove their skills independently.</p>

                  <ul className="space-y-1.5 mb-6 flex-1 mx-auto max-w-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-logo-gold font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Verified Thought-Log Dashboard</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-gold font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">AI Proficiency Verification</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-gold font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Proof-of-Logic Repository</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-gold font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Shareable Living Portfolio</span>
                    </li>
                  </ul>

                  <Button
                    asChild
                    size="md"
                    className="w-full bg-gradient-to-r from-logo-gold to-logo-blue hover:from-logo-gold/90 hover:to-logo-blue/90 text-white font-semibold text-sm py-5"
                  >
                    <Link to={user ? "/forensic-app" : "/signin"}>Start Self-Paced</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Card 2 - Guided Track */}
              <Card className="border border-logo-blue/20 bg-blue-50/30 dark:bg-blue-950/10 overflow-hidden flex flex-col h-full shadow-lg">
                <CardContent className="p-6 sm:p-8 flex-1 flex flex-col">
                  <div className="text-center mb-6">
                    <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">The Guided Track</h3>
                    <p className="text-xs text-foreground/70 mb-3 font-medium">Mentored Mastery</p>
                    <div className="mb-2">
                      <span className="text-sm font-semibold text-logo-blue">price depends on the mentor</span>
                    </div>
                  </div>

                  <p className="text-sm text-foreground/80 text-center mb-5 leading-relaxed">Best for those who want expert feedback to accelerate their career.</p>

                  <ul className="space-y-1.5 mb-6 flex-1 mx-auto max-w-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-logo-blue font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Verified Thought-Log Dashboard</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-blue font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">AI Proficiency Verification</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-blue font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Proof-of-Logic Repository</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-blue font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">Shareable Living Portfolio</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-logo-blue font-bold flex-shrink-0 text-base">•</span>
                      <span className="text-foreground/85 text-sm">1-on-1 Career Mentorship</span>
                    </li>
                  </ul>

                  <Button
                    asChild
                    size="md"
                    className="w-full bg-gradient-to-r from-logo-blue to-cyber-blue hover:from-logo-blue/90 hover:to-cyber-blue/90 text-white font-semibold text-sm py-5"
                  >
                    <Link to="/verified-mentors">Choose from verified mentors</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Compact Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-logo-gold/5 to-logo-blue/5">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-10">
              How It Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Work */}
              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4">
                  <div className="w-full h-full bg-gradient-to-br from-logo-gold to-logo-blue rounded-full flex items-center justify-center shadow-lg">
                    <Github className="h-7 w-7 text-white" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-foreground mb-2">Work</h3>
                <p className="text-sm text-foreground/70">Build using your AI tools.</p>
              </div>

              {/* Verify */}
              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4">
                  <div className="w-full h-full bg-gradient-to-br from-logo-blue to-cyber-blue rounded-full flex items-center justify-center shadow-lg">
                    <Check className="h-7 w-7 text-white" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-foreground mb-2">Verify</h3>
                <p className="text-sm text-foreground/70">Our engine audits your logic, not just your output.</p>
              </div>

              {/* Succeed */}
              <div className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4">
                  <div className="w-full h-full bg-gradient-to-br from-cyber-blue to-electric-gold rounded-full flex items-center justify-center shadow-lg">
                    <Zap className="h-7 w-7 text-white" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-foreground mb-2">Succeed</h3>
                <p className="text-sm text-foreground/70">Share your Evidence Link with recruiters.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Why SkillGo - Quick Facts */}
      <section className="py-12 sm:py-16 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-10">
              Why Choose SkillGo
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 text-center sm:text-left">
                <h3 className="font-bold text-foreground mb-2">Zero Hallucinations</h3>
                <p className="text-sm text-foreground/70">Authentic evidence of human-AI collaboration that employers trust.</p>
              </div>
              <div className="p-5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 text-center sm:text-left">
                <h3 className="font-bold text-foreground mb-2">Build for what employers expect</h3>
                <p className="text-sm text-foreground/70">SkillGo is tailored to make you job fit</p>
              </div>
              <div className="p-5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 text-center sm:text-left">
                <h3 className="font-bold text-foreground mb-2">The Anti-Static CV</h3>
                <p className="text-sm text-foreground/70">Your portfolio updates automatically every time you solve a problem.</p>
              </div>
              <div className="p-5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 text-center sm:text-left">
                <h3 className="font-bold text-foreground mb-2">Built on Execution</h3>
                <p className="text-sm text-foreground/70">Progress is measured through actual work</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Image Showcase Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-logo-gold/5 to-logo-blue/5">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-12">
              See SkillGo in Action
            </h2>

            {/* Image Placeholder Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="rounded-lg h-48 sm:h-64 overflow-hidden">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2Fa8248156080b48459a332d26e8ec1c3d%2Fe88bc0f123cc41588f2f0a69a0ab5c4d?format=webp&width=800&height=1200"
                  alt="Why Choose SkillGo - Key features display"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-lg h-48 sm:h-64 overflow-hidden">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2Fa8248156080b48459a332d26e8ec1c3d%2F734db10b93e84855821da5f7cb8cc749?format=webp&width=800&height=1200"
                  alt="Team collaboration with Evolving CV and AI features"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="mt-10 text-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-logo-gold to-logo-blue hover:from-logo-gold/90 hover:to-logo-blue/90 text-white px-8 py-6 text-base font-bold"
              >
                <Link to={user ? "/forensic-app" : "/signin"} className="flex items-center justify-center">
                  Stop Claiming. Start Proving.
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
