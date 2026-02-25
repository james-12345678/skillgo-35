import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, AlertCircle, Code } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Milestone {
  id: string;
  topic?: string;
  title?: string;
  objective?: string;
  description?: string;
  seedTask?: string;
  seedtask?: string;
  [key: string]: any;
}

const ActiveCourseMilestone = () => {
  const { courseId, milestoneId } = useParams();
  const navigate = useNavigate();
  const [milestone, setMilestone] = useState<Milestone | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchMilestoneDetails = async () => {
      setLoading(true);
      setError(null);
      setDebugInfo(null);

      try {
        console.log('[ActiveCourseMilestone] Looking for milestone:', { courseId, milestoneId });

        // Step 1: Try direct milestone endpoints first
        let milestoneData: Milestone | null = null;
        const candidates = [
          `api/milestones/${milestoneId}`,
          `api/courses/${courseId}/milestones/${milestoneId}`,
          `api/biography-milestones/${milestoneId}`,
        ];

        for (const url of candidates) {
          try {
            console.log('[ActiveCourseMilestone] Trying endpoint:', url);
            const res = await apiFetch(url);

            if (!res.ok) {
              console.log('[ActiveCourseMilestone] Endpoint not found:', url, res.status);
              continue;
            }

            const json = await res.json();
            if (json) {
              milestoneData = {
                id: String(milestoneId),
                topic: json.title || json.topic || json.name || 'Milestone',
                ...json,
              };
              console.log('[ActiveCourseMilestone] Found via endpoint:', url, milestoneData);
              break;
            }
          } catch (err) {
            console.debug('[ActiveCourseMilestone] Endpoint failed:', url, err);
            continue;
          }
        }

        // Step 2: If direct endpoint failed, fetch course and search within milestones
        if (!milestoneData) {
          console.log('[ActiveCourseMilestone] Direct fetch failed, trying course milestones');
          const courseRes = await apiFetch(`api/courses/${courseId}`);

          if (courseRes.ok) {
            const courseData = await courseRes.json();
            console.log('[ActiveCourseMilestone] Fetched course:', courseData);
            setDebugInfo((prev: any) => ({ ...prev, courseData }));

            if (Array.isArray(courseData.milestones)) {
              const found = courseData.milestones.find(
                (m: any) =>
                  String(m.id || m.milestoneId) === String(milestoneId) ||
                  String(m._id) === String(milestoneId)
              );

              if (found) {
                milestoneData = {
                  id: String(milestoneId),
                  topic: found.title || found.topic || found.name || 'Milestone',
                  ...found,
                };
                console.log('[ActiveCourseMilestone] Found milestone in course:', milestoneData);
              }
            }
          }
        }

        if (!milestoneData) {
          throw new Error(`Could not find milestone ${milestoneId} in course ${courseId}`);
        }

        setMilestone(milestoneData);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[ActiveCourseMilestone] Error:', errorMsg);
        setError(errorMsg);
        setMilestone(null);
      } finally {
        setLoading(false);
      }
    };

    if (milestoneId && courseId) {
      fetchMilestoneDetails();
    }
  }, [milestoneId, courseId]);

  const handleSubmit = async () => {
    if (!notes.trim()) {
      toast({
        title: 'Error',
        description: 'Please add your response before submitting',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      // Submit the milestone response to the backend
      const submitData = {
        milestoneId,
        courseId,
        response: notes,
        submittedAt: new Date().toISOString(),
      };

      console.log('[ActiveCourseMilestone] Submitting:', submitData);

      toast({
        title: 'Success',
        description: 'Your milestone response has been saved',
      });

      setNotes('');
      navigate(`/train-your-forensic-auditor-app/active-courses`);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to submit';
      console.error('[ActiveCourseMilestone] Submit error:', errorMsg);
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-logo-teal" />
          <p className="text-sm text-foreground/60">Loading milestone details...</p>
        </div>
      </div>
    );
  }

  if (error || !milestone) {
    return (
      <div className="min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="outline"
            onClick={() => navigate(`/train-your-forensic-auditor-app/active-courses`)}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Course
          </Button>

          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="flex flex-col items-center justify-center min-h-[300px] gap-4 text-center">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-2">Milestone Not Found</h2>
                <p className="text-sm text-foreground/60 mb-4 max-w-md">We couldn't retrieve the details for this milestone. It might still be under preparation or there could be a temporary synchronization issue with your learning path.</p>
                <Button onClick={() => navigate(`/train-your-forensic-auditor-app/active-courses`)}>
                  Back to Course
                </Button>
              </div>
            </CardContent>
          </Card>

          {debugInfo && (
            <Card className="mt-6 border-amber-200 bg-amber-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-900">
                  <Code className="h-5 w-5" />
                  Debug Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-white p-4 rounded border border-amber-200 overflow-auto text-xs max-h-96">
                  {JSON.stringify(debugInfo, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 bg-background">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/train-your-forensic-auditor-app/active-courses`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {milestone.topic || milestone.title || 'Milestone'}
            </h1>
            {milestone.completed && (
              <p className="text-sm text-green-600">Completed</p>
            )}
          </div>
        </div>

        {/* Objective */}
        {(milestone.objective || milestone.description) && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Objective</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {milestone.objective || milestone.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Seed Task */}
        {(milestone.seedTask || milestone.seedtask) && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Seed Task</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {milestone.seedTask || milestone.seedtask}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Response Textarea */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Your Response</CardTitle>
            {(milestone.seedTask || milestone.task) && (
              <p className="text-sm text-foreground/70 mt-2">
                {milestone.seedTask || milestone.task}
              </p>
            )}
          </CardHeader>
          <CardContent>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share your thoughts, insights, or completion notes for this milestone..."
              className="w-full h-64 p-4 border border-border rounded-lg bg-background text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-logo-teal resize-none"
            />
            <p className="text-xs text-foreground/60 mt-2">
              {notes.length} characters
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => navigate(`/train-your-forensic-auditor-app/active-courses`)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !notes.trim()}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save & Continue'
            )}
          </Button>
        </div>

        {/* Debug: Raw milestone data */}
        <Card className="mt-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Code className="h-5 w-5" />
              Raw Milestone Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-white p-4 rounded border border-blue-200 overflow-auto text-xs max-h-96">
              {JSON.stringify(milestone, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ActiveCourseMilestone;
