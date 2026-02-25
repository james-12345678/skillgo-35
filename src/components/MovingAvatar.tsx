import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, apiUrl } from "@/lib/api";
import { userReflectionEventBus } from "@/lib/userReflectionEventBus";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { X, User, Sparkles } from "lucide-react";

const MovingAvatar = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [twinData, setTwinData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [conversationInput, setConversationInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reflectionResponse, setReflectionResponse] = useState<string | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);

  // Listen for SignalR user reflection responses
  useEffect(() => {
    const handler = (ev: Event) => {
      try {
        const ce = ev as CustomEvent<any>;
        const d = ce.detail;

        console.log('[MovingAvatar] User reflection response received:', {
          responseLength: d?.aiResponse?.length || 0,
        });

        if (!d || !d.aiResponse) {
          console.warn('[MovingAvatar] Event missing aiResponse, ignoring');
          return;
        }

        const responseText = String(d.aiResponse).trim();
        setReflectionResponse(responseText);
        try { toast({ title: 'Reflection received', duration: 3000 }); } catch (e) {}
      } catch (e) {
        console.debug('userReflection handler error', e);
      }
    };
    userReflectionEventBus.addEventListener('userReflection', handler as EventListener);

    return () => {
      userReflectionEventBus.removeEventListener('userReflection', handler as EventListener);
    };
  }, [toast]);



  // Circular/revolving movement animation
  useEffect(() => {
    const animate = () => {
      const avatarSize = 64; // Avatar width/height
      const headerHeight = 80; // Approximate sticky header height (DashboardLayout header)
      const moveDistance = (window.innerHeight - headerHeight) / 2 - 50; // Move from near bottom to header boundary

      // Keep avatar on the right side
      const x = window.innerWidth - avatarSize - 30; // 30px from right edge

      // Get vertical center, but constrain so avatar bounces at header level
      const centerY = (window.innerHeight + headerHeight) / 2;

      // Oscillate up and down using sine wave, with header as upper boundary
      let y = centerY + moveDistance * Math.sin(angleRef.current) - avatarSize / 2;

      // Constrain y position: minimum is header height, maximum is window height minus avatar size
      y = Math.max(headerHeight, Math.min(y, window.innerHeight - avatarSize));

      setPosition({
        x: Math.max(0, Math.min(x, window.innerWidth - avatarSize)),
        y: y,
      });

      // Increment angle for smooth oscillation
      angleRef.current += Math.PI / 1440; // Very slow up/down motion (~24 seconds per full cycle)

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const fetchWhoYouAre = async () => {
    if (!user || !user.id) {
      setError("User ID not available");
      return;
    }

    setIsLoading(true);
    setError(null);

    const endpoint = `api/user-inferences/user-summaries`;

    try {
      const response = await apiFetch(endpoint);
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (!response.ok) {
        setError(data?.message || text || `HTTP ${response.status}`);
        return;
      }

      setTwinData(data);
    } catch (err) {
      console.error("Error fetching who you are:", err);
      setError("We're having trouble retrieving your forensic auditor's personality profile at the moment. Please try again in a few seconds.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarClick = () => {
    setShowModal(true);
    fetchWhoYouAre();
  };

  const handleConversationSubmit = async () => {
    if (!conversationInput.trim()) return;

    setIsSubmitting(true);
    setReflectionResponse(null);
    try {
      const payload = {
        biographyMilestoneId: 0,
        conversationId: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        aiResponse: null,
        answer: conversationInput.trim(),
      };

      console.log('[MovingAvatar] Posting to api/user-reflection/generate-user-reflection', payload);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

      try {
        const storedToken = localStorage.getItem('auth_token');
        if (storedToken) {
          headers['Authorization'] = `Bearer ${storedToken}`;
        }
      } catch (e) {
        console.debug('Failed to get auth token:', e);
      }

      // Retry logic with exponential backoff
      const maxRetries = 3;
      let lastError: any = null;
      let res: Response | null = null;

      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          console.log(`[MovingAvatar] Attempt ${attempt + 1}/${maxRetries}`);

          res = await apiFetch('api/user-reflection/generate-user-reflection', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });

          console.log('[MovingAvatar] Response status:', res?.status, 'ok:', res?.ok);

          // If successful, break out of retry loop
          if (res && (res.ok || res.status < 500)) {
            break;
          }

          // If server error (5xx), retry
          if (res && res.status >= 500) {
            lastError = `HTTP ${res.status}`;
            if (attempt < maxRetries - 1) {
              const delayMs = Math.min(1000 * Math.pow(2, attempt), 10000);
              console.log(`[MovingAvatar] Server error, retrying in ${delayMs}ms`);
              await new Promise(resolve => setTimeout(resolve, delayMs));
              continue;
            }
          }
          break;
        } catch (err) {
          lastError = err;
          if (attempt < maxRetries - 1) {
            const delayMs = Math.min(1000 * Math.pow(2, attempt), 10000);
            console.log(`[MovingAvatar] Network error, retrying in ${delayMs}ms`, err);
            await new Promise(resolve => setTimeout(resolve, delayMs));
            continue;
          }
          break;
        }
      }

      if (!res) {
        console.error('[MovingAvatar] No response received after retries', lastError);
        try { toast({ title: 'Network error while submitting. Please try again.', duration: 6000 }); } catch (e) {}
        return;
      }

      let data: any = null;
      try { data = await res.json().catch(() => null); } catch (e) {
        console.error('[MovingAvatar] JSON parse error:', e);
        data = null;
      }

      console.log('[MovingAvatar] Response data:', data);

      if (!res.ok) {
        const msg = (data && (data.message || data.error)) || `HTTP ${res.status}`;
        console.error('[MovingAvatar] Request failed:', msg);
        try { toast({ title: 'Submission failed', description: String(msg), duration: 6000 }); } catch (e) {}
        return;
      }

      // Extract AI response from response (like TwinCourses does)
      const extractedResponse = data?.aiResponse || data?.ai_response || data?.AIResponse || data?.response || null;

      console.log('[MovingAvatar] Extracted response:', extractedResponse);

      // Success: apply the extracted response from POST response immediately (like TwinCourses does)
      // SignalR will still work as a real-time update if it arrives
      if (extractedResponse) {
        try {
          const responseText = String(extractedResponse).trim();
          setReflectionResponse(responseText);
        } catch (e) {
          console.debug('Failed to apply extracted response', e);
        }
      }

      setConversationInput("");
    } catch (err) {
      console.error('Submit error', err);
      try { toast({ title: 'Error submitting response', duration: 6000 }); } catch (e) {}
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Moving Avatar Button */}
      <div className="fixed z-20 pointer-events-auto" style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}>
        <button
          onClick={handleAvatarClick}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex flex-col items-center justify-center text-white shadow-lg hover:shadow-2xl ring-2 ring-ai-accent/30 hover:ring-ai-accent/50 transition-all duration-200 cursor-pointer hover:scale-110 relative"
          title={`${user?.name || 'User'} - Living CV - Click to capture your personality`}
        >
          <img
            src="https://cdn.builder.io/api/v1/image/assets%2F9eb589ffbc6c49358297f18e37def568%2F0fb538707ff246ea959191443a319ae0?format=webp&width=800"
            alt="Living CV Avatar"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover"
          />
        </button>
        {user?.name && (
          <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 max-w-32 text-center break-words bg-logo-teal text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
            {user.name} Living CV
          </div>
        )}
      </div>

      {/* Modal for showing data */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl max-h-[calc(100vh-120px)] p-4 mt-8 flex flex-col">
          <DialogHeader className="sr-only">
            <DialogTitle>Your Living CV</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 pr-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-3 border-electric-teal border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <Card className="p-4 bg-red-50 border-red-200">
              <p className="text-xs text-red-600">{error}</p>
              <Button
                onClick={fetchWhoYouAre}
                className="mt-2 w-full text-xs"
                size="sm"
              >
                Try Again
              </Button>
            </Card>
          ) : twinData ? (
            <div className="space-y-3">
              {/* Profile Section - Full Width */}
              {twinData.summary && (
                <Card className="border-electric-teal/20 no-copy">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-blue" />
                        <h3 className="bg-gradient-to-r from-logo-blue via-electric-gold to-logo-gold bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm no-copy">
                          ✨ Profile ✨
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div
                        className="p-2 rounded bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 border-l-2 border-logo-blue no-copy"
                      >
                        <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 leading-relaxed no-copy" style={{lineHeight: '1.8'}}>
                          {twinData.summary}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Your Personality Section - Full Width */}
              {twinData.personality && (
                <Card className="border-electric-teal/20 no-copy">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-blue" />
                        <h3 className="bg-gradient-to-r from-logo-blue via-electric-gold to-logo-gold bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm no-copy">
                          ✨ Your personality ✨
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div
                        className="p-2 rounded bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 border-l-2 border-logo-blue no-copy"
                      >
                        <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 leading-relaxed no-copy" style={{lineHeight: '1.8'}}>
                          {twinData.personality}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Skills and Experience Sections - Side by Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Softskills Card */}
                <Card className="border-electric-teal/20 no-copy">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-blue" />
                        <h3 className="bg-gradient-to-r from-logo-blue via-electric-gold to-logo-gold bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm no-copy">
                          ✨ Your softskills ✨
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {(twinData.softSkills && Array.isArray(twinData.softSkills) ? twinData.softSkills : (twinData.softSkills ? [twinData.softSkills] : [])).map((skill, index) => (
                        <div
                          key={index}
                          className="p-2 rounded bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 border-l-2 border-logo-blue no-copy"
                        >
                          <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 leading-relaxed flex items-center gap-2 no-copy" style={{lineHeight: '1.8'}}>
                            <span className="text-logo-gold font-bold flex-shrink-0">✓</span>
                            <span>{typeof skill === "string" ? skill : skill.name || skill}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Hardskills Card */}
                <Card className="border-electric-teal/20 no-copy">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 animate-pulse text-logo-blue" />
                        <h3 className="bg-gradient-to-r from-logo-blue via-electric-gold to-logo-gold bg-clip-text text-transparent animate-pulse font-bold text-xs sm:text-sm no-copy">
                          ✨ Your hardskills ✨
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {(twinData.hardSkills && Array.isArray(twinData.hardSkills) ? twinData.hardSkills : (twinData.hardSkills ? [twinData.hardSkills] : [])).map((exp, index) => (
                        <div
                          key={index}
                          className="p-2 rounded bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 border-l-2 border-logo-blue no-copy"
                        >
                          <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 leading-relaxed flex items-center gap-2 no-copy" style={{lineHeight: '1.8'}}>
                            <span className="text-logo-gold font-bold flex-shrink-0">✓</span>
                            <span>{typeof exp === "string" ? exp : exp.title || exp.role || exp}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Empty State */}
              {(!twinData.summary && !twinData.personality && !twinData.softSkills && !twinData.hardSkills) && (
                  <Card className="border-electric-teal/20">
                    <CardContent className="p-3">
                      <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 text-center leading-relaxed no-copy" style={{lineHeight: '1.8'}}>
                        Your CV data is being built. Answer more questions in the Capture Your
                        Personality section to populate your Living CV.
                      </p>
                    </CardContent>
                  </Card>
                )}

              {/* Conversation Section */}
              <div className="border-t pt-4 mt-4">
                <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 mb-3 text-center leading-relaxed" style={{lineHeight: '1.8'}}>
                  I am {user?.name || "User"} Living CV. You can send any question to digitize your skills on any field like marketing, management etc
                </p>
                <div className="space-y-2">
                  {/* Display reflection response if available */}
                  {reflectionResponse && (
                    <div className="mb-3 p-3 bg-electric-teal/5 border-l-2 border-electric-teal rounded">
                      <p className="text-[10px] sm:text-xs font-medium text-gray-800 dark:text-gray-100 leading-relaxed" style={{lineHeight: '1.8'}}>
                        {reflectionResponse}
                      </p>
                    </div>
                  )}

                  <Textarea
                    placeholder=""
                    value={conversationInput}
                    onChange={(e) => setConversationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleConversationSubmit();
                      }
                    }}
                    className="resize-none text-xs"
                    rows={3}
                  />
                  <Button
                    onClick={handleConversationSubmit}
                    disabled={!conversationInput.trim() || isSubmitting}
                    className="w-full text-xs"
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MovingAvatar;
