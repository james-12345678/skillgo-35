import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AuthForm from "@/components/auth/AuthForm";
import { ArrowLeft } from "lucide-react";

const SimpleAuth = () => {
  const navigate = useNavigate();


  return (
    <div className="min-h-screen bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 flex flex-col p-3 sm:p-6 md:items-center md:justify-center">
      {/* Back Button and Logo */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="text-muted-foreground hover:text-foreground hover:bg-logo-teal/10 min-h-[44px] min-w-[44px] px-3 py-2 text-xs sm:text-sm z-20 transition-colors duration-100"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 mr-0 sm:mr-2 flex-shrink-0" />
          <span className="sr-only sm:not-sr-only sm:inline">Back</span>
        </Button>

      </div>

      <Card className="w-full max-w-sm sm:max-w-md mx-auto border-2 border-transparent bg-gradient-to-r from-logo-teal/30 via-logo-blue/30 to-logo-teal/30 p-[2px] rounded-lg shadow-2xl shadow-logo-teal/20">
        <div className="bg-card rounded-[6px] h-full w-full">
        <CardHeader className="text-center px-4 py-4 sm:px-6 sm:py-6">
          <div className="flex items-center justify-center mb-3">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
              alt="SkillGo"
              className="h-12 sm:h-14 object-contain"
            />
          </div>
        </CardHeader>

        <CardContent className="px-4 py-4 sm:px-6 sm:py-6">
          <AuthForm />
        </CardContent>
        </div>
      </Card>
    </div>
  );
};

export default SimpleAuth;
