import { useState, useEffect } from 'react';
import { apiFetch, apiFetchWithTimeout } from '@/lib/api';

export interface UnlockedCourse {
  adultCourseId: number;
  courseTitle: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
}

export interface CourseWithUnlock {
  id: string | number;
  adultCourseId: number;
  title: string;
  courseTitle?: string;
  description?: string;
  faculty?: string;
  level?: string;
  duration?: string;
  rating?: number;
  progress?: number;
  price?: number;
  university?: string;
  isUnlocked: boolean;
  unlockedAt?: string | null;
  [key: string]: any;
}

interface UseCourseReturn {
  courses: CourseWithUnlock[];
  loading: boolean;
  error: string | null;
  getCourseById: (id: string | number) => CourseWithUnlock | undefined;
}

const COURSES_CACHE_TTL = 1000 * 60 * 10; // 10 minutes
const courseCacheRef = {
  data: null as CourseWithUnlock[] | null,
  timestamp: 0,
  unlockedMap: new Map<number, UnlockedCourse>()
};

// Expose cache clearing on window for payment success callbacks
if (typeof window !== 'undefined') {
  (window as any).__clearCoursesCache = () => {
    courseCacheRef.data = null;
    courseCacheRef.timestamp = 0;
    courseCacheRef.unlockedMap.clear();
    console.log('[useCourses] Cache cleared - courses will be refetched on next load');
  };
}

export const useCourses = (): UseCourseReturn => {
  const [courses, setCourses] = useState<CourseWithUnlock[]>([]);
  const [loading, setLoading] = useState(!courseCacheRef.data);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadCourses = async () => {
      const now = Date.now();

      // Always fetch fresh unlock status first
      let unlockedCourseId: number | null = null;
      let unlockedAt: string | undefined = undefined;
      try {
        const unlockedRes = await apiFetch('api/Courses/get-unlocked-course');
        if (unlockedRes?.ok) {
          const unlockedData = await unlockedRes.json();
          if (unlockedData?.adultCourseId) {
            unlockedCourseId = Number(unlockedData.adultCourseId);
            unlockedAt = unlockedData.unlockedAt;
          }
        }
      } catch (err) {
        console.debug('[useCourses] Could not fetch unlocked course status:', err);
      }

      // Check course cache (courses don't change often, but unlock status must always be fresh)
      // Cache is cleared when timestamp is set to 0 (e.g., after successful payment)
      if (courseCacheRef.data && courseCacheRef.timestamp > 0 && now - courseCacheRef.timestamp < COURSES_CACHE_TTL) {
        if (mounted) {
          // Apply fresh unlock status to cached courses
          const updatedCourses = courseCacheRef.data.map(course => ({
            ...course,
            isUnlocked: unlockedCourseId ? course.adultCourseId === unlockedCourseId : false,
            unlockedAt: unlockedCourseId && course.adultCourseId === unlockedCourseId ? unlockedAt : undefined,
          }));
          setCourses(updatedCourses);
          console.debug('[useCourses] Using cached courses with fresh unlock status (age:', Math.round((now - courseCacheRef.timestamp) / 1000), 'seconds)');
        }
        return;
      }

      console.debug('[useCourses] Cache miss or expired, fetching fresh courses', {
        hasCache: !!courseCacheRef.data,
        timestamp: courseCacheRef.timestamp,
        isExpired: courseCacheRef.timestamp > 0 ? (now - courseCacheRef.timestamp >= COURSES_CACHE_TTL) : 'never loaded',
      });

      setLoading(true);
      setError(null);

      try {
        // Fetch all courses
        const coursesRes = await (
          typeof apiFetchWithTimeout === 'function'
            ? apiFetchWithTimeout('api/Courses', {}, 15000)
            : apiFetch('api/Courses')
        );

        if (!coursesRes?.ok) {
          throw new Error('Failed to fetch courses');
        }

        const coursesData = await coursesRes.json();
        if (!Array.isArray(coursesData)) {
          throw new Error('Invalid courses data format');
        }

        // Unlock status was already fetched at the top of loadCourses
        console.debug('[useCourses] Found unlocked course:', {
          adultCourseId: unlockedCourseId,
          unlockedAt: unlockedAt,
        });

        // Build map for quick lookup
        let unlockedMap = new Map<number, UnlockedCourse>();
        if (unlockedCourseId) {
          unlockedMap.set(unlockedCourseId, {
            adultCourseId: unlockedCourseId,
            courseTitle: '',
            isUnlocked: true,
            unlockedAt: unlockedAt || null,
          });
        }
        courseCacheRef.unlockedMap = unlockedMap;

        console.debug('[useCourses] Fetched courses and unlock status', {
          coursesCount: coursesData.length,
          unlockedCount: unlockedMap.size,
          unlockedMap: Array.from(unlockedMap.entries()).map(([id, course]) => ({
            adultCourseId: id,
            isUnlocked: course.isUnlocked,
          })),
        });

        // Merge course data with unlock status
        const merged: CourseWithUnlock[] = coursesData.map((course: any, idx: number) => {
          const adultCourseId = course.adultCourseId || course.courseId || (idx + 1);
          const courseAdultId = Number(adultCourseId);

          // Use the fresh unlock status if available, otherwise fallback to what the course object says
          const isUnlocked = unlockedMap.has(courseAdultId) || !!course.isUnlocked;

          return {
            ...course,
            id: course.id || `remote-${idx}`,
            adultCourseId: courseAdultId,
            title: course.title || course.courseName || course.name || `Course ${idx + 1}`,
            courseTitle: course.courseTitle,
            description: course.description || '',
            faculty: course.faculty || course.category || course.department || 'Professional Studies',
            level: course.level || 'Intermediate',
            duration: course.duration || 'Self-paced',
            rating: Number(course.rating ?? 5),
            progress: course.progress ? Number(course.progress) : 0,
            price: course.price !== undefined ? Number(course.price) : 1699,
            university: course.university || course.institution || 'SkillGo Forensic Platform',
            isUnlocked: isUnlocked,
            unlockedAt: isUnlocked ? (unlockedAt || course.unlockedAt) : undefined,
          };
        });

        // Cache the result
        courseCacheRef.data = merged;
        courseCacheRef.timestamp = now;

        console.debug('[useCourses] Loaded courses:', {
          total: merged.length,
          courses: merged.map(c => ({
            id: c.id,
            adultCourseId: c.adultCourseId,
            title: c.title,
            price: c.price,
          })),
        });

        if (mounted) {
          setCourses(merged);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('[useCourses] Error:', errorMsg);
        if (mounted) {
          setError(errorMsg);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCourses();

    return () => {
      mounted = false;
    };
  }, []);

  const getCourseById = (id: string | number): CourseWithUnlock | undefined => {
    const numId = Number(id);
    return courses.find(
      course =>
        String(course.id) === String(id) ||
        String(course.adultCourseId) === String(id) ||
        course.adultCourseId === numId
    );
  };

  return {
    courses,
    loading,
    error,
    getCourseById,
  };
};
