import * as React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle2, Mail, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";

const SignUpSuccess = () => {
  const navigate = useNavigate();
  const [isResending, setIsResending] = React.useState(false);
  const [resendStatus, setResendStatus] = React.useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = React.useState("");

  const email = localStorage.getItem('pending_user_email') || "";

  const handleResend = async () => {
    if (!email) {
      setResendStatus("error");
      setErrorMessage("Could not find email address. Please try signing in.");
      return;
    }

    setIsResending(true);
    setResendStatus("idle");
    setErrorMessage("");

    try {
      const response = await apiFetch('api/Auth/resend-confirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ Email: email.trim() }),
      });

      if (response.ok) {
        setResendStatus("success");
      } else {
        const data = await response.json().catch(() => ({}));
        setResendStatus("error");
        setErrorMessage(data.message || "Failed to resend confirmation email.");
      }
    } catch (err) {
      setResendStatus("error");
      setErrorMessage("A network error occurred.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] bg-gradient-to-br from-logo-blue/5 to-logo-blue/10 flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md mx-auto border-2 border-transparent bg-gradient-to-r from-logo-blue/20 via-logo-blue/40 to-logo-blue/20 p-[2px] rounded-lg shadow-2xl shadow-logo-blue/20">
        <div className="bg-card rounded-[6px] h-full w-full overflow-hidden">
          <CardHeader className="text-center px-6 pt-8 pb-2">
            <div className="flex items-center justify-center mb-6">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
                alt="SkillGo"
                className="h-14 sm:h-16 object-contain"
              />
            </div>
            <div className="flex flex-col items-center space-y-2">
              <div className="bg-green-100 p-3 rounded-full mb-2">
                <CheckCircle2 className="h-10 w-10 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Registration Successful</h1>
            </div>
          </CardHeader>

          <CardContent className="px-8 pt-4 pb-10 text-center space-y-6">
            <div className="space-y-4">
              <p className="text-lg text-slate-700 font-medium leading-relaxed">
                We’ve sent a confirmation link to your email.
              </p>
              <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-4 flex items-start gap-3 text-left">
                <Mail className="h-5 w-5 text-logo-blue flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-600">
                  Please check your inbox and click the link to activate your account.
                </p>
              </div>
            </div>

            {resendStatus === "success" && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-700 text-sm font-medium">Confirmation email resent successfully!</p>
              </div>
            )}

            {resendStatus === "error" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm font-medium">{errorMessage}</p>
              </div>
            )}

            <div className="pt-2 flex flex-col space-y-3">
              <Button
                onClick={handleResend}
                disabled={isResending}
                variant="outline"
                className="w-full h-11 border-logo-blue/30 hover:bg-logo-blue/5 text-logo-blue font-semibold"
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Resend confirmation email
                  </>
                )}
              </Button>

              <Button asChild className="w-full h-11 bg-logo-blue hover:bg-logo-blue/90 text-white font-bold shadow-lg shadow-logo-blue/20 transition-all active:scale-[0.98]">
                <Link to="/signin">
                  Go to Sign In
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
};

export default SignUpSuccess;
