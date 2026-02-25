import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, apiFetchWithTimeout } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, AlertCircle, Unlock, CheckCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';

interface UnlockedCourseResponse {
  adultCourseId: number;
  isUnlocked: boolean;
  unlockedAt: string;
}

interface Milestone {
  id: string;
  topic?: string;
  title?: string;
  objective?: string;
  description?: string;
  task?: string;
  seedTask?: string;
  isUnlocked?: boolean;
  completed?: boolean;
  [key: string]: any;
}

interface Course {
  id: string;
  title: string;
  description?: string;
  milestones: Milestone[];
  [key: string]: any;
}

const MILESTONE_CACHE_TTL = 60000; // 1 minute
const milestoneDetailCache = new Map<string, { ts: number; detail: any }>();

const ActiveCourses = () => {
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog states
  const [showMilestoneDialog, setShowMilestoneDialog] = useState(false);
  const [dialogMilestone, setDialogMilestone] = useState<Milestone | null>(null);
  const [dialogResponse, setDialogResponse] = useState('');
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogDetailLoading, setDialogDetailLoading] = useState(false);
  const dialogResponseRef = useRef<HTMLTextAreaElement>(null);

  // Fetch milestone details from API
  const fetchMilestoneDetail = async (key: string) => {
    const k = String(key);
    if (!k) return null;

    // Return cached value if fresh
    try {
      const cached = milestoneDetailCache.get(k);
      if (cached && Date.now() - cached.ts < MILESTONE_CACHE_TTL) {
        return cached.detail;
      }
    } catch (e) {
      // ignore cache errors
    }

    try {
      const path = `api/biography-milestones/milestones/${encodeURIComponent(k)}`;
      const res =
        typeof apiFetchWithTimeout === 'function'
          ? await apiFetchWithTimeout(path, { method: 'GET' }, 30000)
          : await apiFetch(path);

      if (!res || !res.ok) return null;

      let json: any = null;
      try {
        json = await res.json().catch(() => null);
      } catch {
        json = null;
      }

      const obj = json?.data ?? json?.result ?? json?.value ?? json;
      if (!obj) return null;

      const detail = {
        objective:
          obj.objective ??
          obj.description ??
          obj.objectiveText ??
          obj.goal ??
          obj.objectives ??
          undefined,
        task:
          obj.task ??
          obj.seedTask ??
          obj.question ??
          obj.taskDescription ??
          obj.tasks ??
          undefined,
      };

      if (
        !detail.objective &&
        !detail.task &&
        Array.isArray(obj) &&
        obj.length
      ) {
        const first = obj[0];
        const fallback = {
          objective:
            first.objective ??
            first.description ??
            first.objectiveText ??
            first.goal ??
            undefined,
          task:
            first.task ??
            first.seedTask ??
            first.question ??
            first.taskDescription ??
            undefined,
        };
        try {
          milestoneDetailCache.set(k, { ts: Date.now(), detail: fallback });
        } catch (e) {
          /* ignore */
        }
        return fallback;
      }

      const result = detail.objective || detail.task ? detail : null;
      try {
        milestoneDetailCache.set(k, { ts: Date.now(), detail: result });
      } catch (e) {
        /* ignore */
      }
      return result;
    } catch (err) {
      console.debug('fetchMilestoneDetail failed', err);
      return null;
    }
  };

  useEffect(() => {
    const fetchActiveCourse = async () => {
      setLoading(true);
      setError(null);

      try {
        // Step 1: Fetch unlocked course info
        const unlockedRes = await apiFetch('api/courses/get-unlocked-course');

        if (!unlockedRes.ok) {
          if (unlockedRes.status === 404) {
            // No active course is a valid state, not an error
            setCourse(null);
            setLoading(false);
            return;
          }
          throw new Error(`Failed to fetch unlocked course: ${unlockedRes.status}`);
        }

        const unlockedData: UnlockedCourseResponse = await unlockedRes.json();
        console.log('[ActiveCourses] Unlocked course response:', unlockedData);

        if (!unlockedData?.adultCourseId) {
          setCourse(null);
          setLoading(false);
          return;
        }

        // Step 2: Fetch full course details
        const courseId = unlockedData.adultCourseId;
        const courseRes = await apiFetch(`api/courses/${courseId}`);

        if (!courseRes.ok) {
          throw new Error(`Failed to fetch course details: ${courseRes.status}`);
        }

        const courseData = await courseRes.json();
        console.log('[ActiveCourses] Course data:', courseData);

        // Step 3: Fetch milestones for this course
        let milestones: Milestone[] = [];
        const milestoneCandidates = [
          `api/courses/${courseId}/milestones`,
          `api/milestones?courseId=${courseId}`,
        ];

        for (const url of milestoneCandidates) {
          try {
            console.log('[ActiveCourses] Fetching milestones from:', url);
            const res = await apiFetch(url);
            if (!res.ok) continue;

            const json = await res.json();
            if (!json) continue;

            // Handle different response formats
            if (Array.isArray(json)) {
              milestones = json.map((m: any, i: number) => {
                const id = String(m.id ?? m.milestoneId ?? m._id ?? i);
                return {
                  id,
                  topic: m.title || m.topic || m.name || m.objective || String(m.week ?? i + 1),
                  objective: m.objective || m.description || undefined,
                  description: m.description || undefined,
                  seedTask: m.seedTask || m.task || m.aiTask || undefined,
                  isUnlocked: true,
                  completed: m.completed ?? false,
                  ...m,
                };
              });
            } else if (Array.isArray(json.milestones)) {
              milestones = json.milestones.map((m: any, i: number) => {
                const id = String(m.id ?? m.milestoneId ?? m._id ?? i);
                return {
                  id,
                  topic: m.title || m.topic || m.name || m.objective || String(m.week ?? i + 1),
                  objective: m.objective || m.description || undefined,
                  description: m.description || undefined,
                  seedTask: m.seedTask || m.task || m.aiTask || undefined,
                  isUnlocked: true,
                  completed: m.completed ?? false,
                  ...m,
                };
              });
            } else if (Array.isArray(json.data)) {
              milestones = json.data.map((m: any, i: number) => {
                const id = String(m.id ?? m.milestoneId ?? m._id ?? i);
                return {
                  id,
                  topic: m.title || m.topic || m.name || m.objective || String(m.week ?? i + 1),
                  objective: m.objective || m.description || undefined,
                  description: m.description || undefined,
                  seedTask: m.seedTask || m.task || m.aiTask || undefined,
                  isUnlocked: true,
                  completed: m.completed ?? false,
                  ...m,
                };
              });
            }

            if (milestones.length > 0) break;
          } catch (err) {
            console.debug('[ActiveCourses] Milestone fetch failed for', url, err);
            continue;
          }
        }

        console.log('[ActiveCourses] Loaded milestones:', milestones);

        // Step 4: Combine course and milestones
        const enrichedCourse: Course = {
          id: String(courseId),
          title: courseData.title || courseData.name || 'Course',
          description: courseData.description,
          milestones: milestones.length > 0 ? milestones : [],
          ...courseData,
        };

        setCourse(enrichedCourse);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[ActiveCourses] Error:', errorMsg);
        setError(errorMsg);
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveCourse();
  }, []);

  const openMilestoneDialog = (module: Milestone) => {
    // Immediately show dialog with available module data for snappy UX
    const sanitizeField = (v: any) => {
      try {
        if (!v) return v;
        const s = String(v).trim();
        const isInternal =
          /(^|\W)follow[_-]up[_-]task[\w\.\-:]*($|\W)/i.test(s) ||
          (/^[\w\.\-:]+$/.test(s) && !/\s/.test(s) && /[\.:]/.test(s));
        return isInternal ? null : s;
      } catch (e) {
        return v;
      }
    };

    // Preserve all original fields from the module (including topic/title)
    const sanitizedModule = {
      ...module,
      topic: module.topic || module.title || module.name || 'Milestone',
      task: sanitizeField(
        module?.task ?? module?.aiTask ?? module?.question ?? module?.prompt ?? null
      ),
      aiTask: sanitizeField(module?.aiTask ?? module?.task ?? null),
    } as Milestone;

    setDialogMilestone(sanitizedModule);
    setShowMilestoneDialog(true);
    setDialogResponse('');

    const id = module.id ?? module.milestoneId ?? module._id ?? null;
    if (!id) return;

    const key = String(id);

    // Fetch details in background
    (async () => {
      setDialogDetailLoading(true);
      try {
        const detail = await fetchMilestoneDetail(key);
        if (detail) {
          const sanitizeField = (v: any) => {
            try {
              if (!v) return v;
              const s = String(v).trim();
              const isInternal =
                /(^|\W)follow[_-]up[_-]task[\w\.\-:]*($|\W)/i.test(s) ||
                (/^[\w\.\-:]+$/.test(s) && !/\s/.test(s) && /[\.:]/.test(s));
              return isInternal ? null : s;
            } catch (e) {
              return v;
            }
          };
          const sanitized = {
            objective: detail?.objective,
            task: sanitizeField(
              detail?.task ?? detail?.aiTask ?? detail?.question ?? detail?.prompt ?? null
            ),
            aiTask: sanitizeField(detail?.aiTask ?? detail?.task ?? null),
          } as any;
          // Merge with previous state, preserving the original module data (especially topic)
          setDialogMilestone((prev) =>
            prev ? { ...prev, ...sanitized } : ({ ...sanitized } as Milestone)
          );
        }
      } catch (e) {
        console.debug('fetchMilestoneDetail failed in openMilestoneDialog', e);
      } finally {
        setDialogDetailLoading(false);
      }
    })();

    setTimeout(() => dialogResponseRef.current?.focus(), 0);
  };

  const submitDialog = async () => {
    if (!dialogMilestone) return;
    if (!dialogResponse.trim()) return;

    const biographyMilestoneId = dialogMilestone.id ?? dialogMilestone.milestoneId ?? '';
    const conversationId = dialogMilestone.conversationId ?? dialogMilestone.conversationID ?? null;
    const payload: Record<string, any> = {
      biographyMilestoneId:
        Number.isFinite(Number(biographyMilestoneId)) && Number(biographyMilestoneId) !== 0
          ? Number(biographyMilestoneId)
          : null,
      conversationId: conversationId,
      parentTaskAnswerId: null,
      aiTask: null,
      answer: dialogResponse.trim() || null,
      inference: null,
    };

    try {
      // Optimistic UI: capture and apply user's response immediately so submit feels instant
      const userResponseOptimistic = dialogResponse;
      const originalTask =
        dialogMilestone?.task ??
        dialogMilestone?.seedTask ??
        dialogMilestone?.question ??
        '';

      try {
        setDialogResponse('');
      } catch (e) {
        console.debug('clear dialog response failed', e);
      }

      // Mark milestone completed optimistically
      setDialogMilestone((prev) =>
        prev
          ? { ...prev, completed: true, completedAt: new Date().toISOString() }
          : prev
      );

      // Update course milestones list
      setCourse((prev) =>
        prev && dialogMilestone
          ? {
              ...prev,
              milestones: (prev.milestones || []).map((m) =>
                String(m.id) === String(dialogMilestone.id)
                  ? { ...m, completed: true }
                  : m
              ),
            }
          : prev
      );

      // Fire network request
      setDialogLoading(true);
      try {
        console.debug('[ActiveCourses] Posting to api/biography-milestones/generate-follow-up-task', payload);
        const res = await apiFetch('api/biography-milestones/generate-follow-up-task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!res) {
          try {
            toast({
              title: 'Network error while submitting. Please try again.',
              duration: 6000,
              variant: 'destructive',
            });
          } catch (e) {}
          return;
        }

        let data: any = null;
        try {
          data = await res.json().catch(() => null);
        } catch (e) {
          data = null;
        }

        // Extract AI question from response
        const extractedQuestion =
          data?.aiQuestion ||
          data?.ai_question ||
          data?.AIQuestion ||
          data?.aiTask ||
          data?.ai_task ||
          data?.followUpQuestion ||
          data?.follow_up_question ||
          null;

        // Scrub POST response of ALL AI question fields
        let redacted: any = data;
        try {
          if (data && typeof data === 'object') {
            redacted = JSON.parse(JSON.stringify(data));
            delete redacted.aiQuestion;
            delete redacted.ai_question;
            delete redacted.AIQuestion;
            delete redacted.AIquestion;
            delete redacted.followUpQuestion;
            delete redacted.follow_up_question;
            delete redacted.followupQuestion;
            delete redacted['follow-up-question'];
            delete redacted.question;
            if (redacted.answer && typeof redacted.answer === 'object') {
              delete redacted.answer.aiQuestion;
              delete redacted.answer.ai_question;
              delete redacted.answer.AIQuestion;
              delete redacted.answer.AIquestion;
              delete redacted.answer.followUpQuestion;
              delete redacted.answer.follow_up_question;
              delete redacted.answer.followupQuestion;
              delete redacted.answer['follow-up-question'];
              delete redacted.answer.question;
            }
          }
        } catch (e) {
          console.debug('[ActiveCourses] Failed to redact response', e);
        }

        if (!res.ok) {
          const msg = (data && (data.message || data.error)) || `HTTP ${res.status}`;
          try {
            toast({
              title: 'Submission failed',
              description: String(msg),
              duration: 6000,
              variant: 'destructive',
            });
          } catch (e) {}
          return;
        }

        // Success: apply the extracted question from POST response
        if (extractedQuestion && dialogMilestone) {
          try {
            const questionText = String(extractedQuestion).trim();
            setDialogMilestone((prev) =>
              prev
                ? {
                    ...prev,
                    task: questionText,
                    aiTask: questionText,
                    completed: false,
                    completedAt: undefined,
                  }
                : prev
            );

            setCourse((prev) =>
              prev
                ? {
                    ...prev,
                    milestones: (prev.milestones || []).map((m: any) =>
                      String(m.id) === String(dialogMilestone?.id)
                        ? { ...m, task: questionText, aiTask: questionText }
                        : m
                    ),
                  }
                : prev
            );
          } catch (e) {
            console.debug('[ActiveCourses] Failed to apply extracted question', e);
          }
        }
      } catch (err) {
        console.error('[ActiveCourses] Submit error', err);
        try {
          toast({
            title: 'Error submitting response',
            duration: 6000,
            variant: 'destructive',
          });
        } catch (e) {}
      } finally {
        setDialogLoading(false);
      }
    } catch (err) {
      console.error('[ActiveCourses] Outer error', err);
      try {
        toast({
          title: 'Error submitting response',
          duration: 6000,
          variant: 'destructive',
        });
      } catch (e) {}
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-logo-teal" />
          <p className="text-sm text-foreground/60">Loading your active course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="outline"
            onClick={() => navigate('/train-your-forensic-auditor-app')}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="flex flex-col items-center justify-center min-h-[300px] gap-4 text-center">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-2">Connection Issue</h2>
                <p className="text-sm text-foreground/60 mb-4">
                  We're having trouble loading your active course right now. This could be due to a temporary connection issue with our knowledge base.
                </p>
                <Button onClick={() => navigate('/train-your-forensic-auditor-app/courses')}>
                  Browse Courses
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="outline"
            onClick={() => navigate('/train-your-forensic-auditor-app')}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center min-h-[300px] gap-4 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-2">Start Your Journey</h2>
                <p className="text-sm text-foreground/60 mb-4">
                  You don't have any active courses in your learning path yet. Explore our academy to start your personalized journey today!
                </p>
                <Button onClick={() => navigate('/train-your-forensic-auditor-app/courses')}>
                  Explore Academy
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center justify-center gap-2 mb-8 text-center">
          <h1 className="text-base sm:text-lg font-bold text-foreground">
            {course.title}
          </h1>
          <p className="text-xs text-foreground/70 animate-pulse">Your active skilling path</p>
        </div>

        {/* Description */}
        {course.description && (
          <Card className="mb-8 max-w-3xl mx-auto">
            <CardContent className="pt-6">
              <p className="text-sm text-foreground/80 leading-relaxed text-center">{course.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Milestones */}
        {course.milestones && course.milestones.length > 0 ? (
          <div>
            <h2 className="text-sm font-medium text-foreground/70 text-center mb-6">
              Milestones ({course.milestones.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {course.milestones.map((milestone, idx) => (
                <button
                  key={milestone.id || idx}
                  onClick={() => openMilestoneDialog(milestone)}
                  className="p-4 border border-border/40 rounded-lg hover:border-logo-teal/50 transition-all cursor-pointer group text-center bg-gradient-to-br from-electric-teal/5 to-neural-blue/5 hover:from-electric-teal/10 hover:to-neural-blue/10"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center justify-center gap-2">
                      <h4 className="font-medium text-xs text-foreground/70 group-hover:text-logo-teal transition-colors line-clamp-2">
                        {milestone.topic || milestone.title || `Milestone ${idx + 1}`}
                      </h4>
                      {milestone.isUnlocked && (
                        <Unlock className="h-3 w-3 text-logo-teal flex-shrink-0" />
                      )}
                      {milestone.completed && (
                        <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                    {(milestone.objective || milestone.description) && (
                      <p className="text-[11px] text-foreground/50 line-clamp-2">
                        {milestone.objective || milestone.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <Card className="border-dashed max-w-3xl mx-auto">
            <CardContent className="pt-6 pb-8 text-center">
              <p className="text-sm text-foreground/60 mb-4">Start your personalized journey today! Share your experiences and complete reflections to build your Living CV.</p>
              <Button
                onClick={() => navigate('/forensic-app/courses')}
                variant="outline"
                size="sm"
              >
                Explore Courses
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Milestone Dialog */}
      <Dialog
        open={showMilestoneDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowMilestoneDialog(false);
            setDialogMilestone(null);
            setDialogResponse('');
          }
        }}
      >
        <DialogContent className="w-full max-h-[85vh] sm:max-h-[90vh] overflow-hidden flex flex-col sm:max-w-lg md:max-w-2xl lg:max-w-3xl pt-4 sm:pt-6 px-3 sm:px-6">
          <DialogHeader className="pb-2 sm:pb-3 flex-shrink-0 no-copy">
            <DialogTitle className="flex items-center space-x-2 text-base sm:text-lg pr-6 no-copy">
              <span className="truncate no-copy">
                {dialogMilestone?.topic ?? 'Milestone'}
                {dialogDetailLoading ? ' — loading…' : ''}
              </span>
            </DialogTitle>
            <DialogDescription>
              <span className="text-xs no-copy" style={{ color: '#14b8a6' }}>
                NB: Any information you enter here will be captured and stored as your living CV
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto flex-1 min-h-0 px-0 sm:px-0">
            <div className="py-2 no-copy">
              {/* Objective */}
              <div className="mb-3 no-copy">
                <div className="text-[12px] font-semibold no-copy">Objective</div>
                <div className="text-sm text-gray-700 font-['Poppins'] no-copy">
                  {dialogMilestone?.objective ?? dialogMilestone?.description ?? 'No objective provided.'}
                </div>
              </div>

              {/* Skill Task */}
              <div className="mb-3 no-copy">
                <div className="text-[12px] font-semibold no-copy">Skill Task</div>
                <div className="text-sm text-gray-700 mb-2 font-['Poppins'] no-copy">
                  {dialogMilestone?.task ?? dialogMilestone?.seedTask ?? 'No task provided.'}
                </div>
                <div className="relative no-copy">
                  <textarea
                    ref={dialogResponseRef}
                    value={dialogResponse}
                    onChange={(e) => setDialogResponse(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (!dialogLoading && dialogResponse.trim()) submitDialog();
                      }
                    }}
                    className="w-full p-2 border rounded text-sm no-copy resize-none focus:outline-none focus:ring-2 focus:ring-logo-teal"
                    placeholder="Type your response here"
                    rows={3}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-3 flex justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowMilestoneDialog(false);
                    setDialogMilestone(null);
                    setDialogResponse('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitDialog()}
                  disabled={dialogLoading || !dialogResponse.trim()}
                >
                  {dialogLoading ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ActiveCourses;
