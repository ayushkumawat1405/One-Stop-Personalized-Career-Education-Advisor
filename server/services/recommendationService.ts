import { Career, StudentProfile, CareerMatchResult, Roadmap, RoadmapItem, AssessmentSubmission, AssessmentQuestion } from '../../src/types';
import { db } from '../db/store';

export class RecommendationService {
  /**
   * Computes explainable match scores for all careers against a student profile & assessment
   */
  public static async computeRecommendations(userId: string): Promise<CareerMatchResult[]> {
    const profile = await db.getProfile(userId);
    const careers = await db.getCareers();
    const assessment = await db.getAssessmentSubmission(userId);
    const questions = await db.getAssessmentQuestions();

    if (!profile) {
      return careers.map(career => ({
        career,
        matchScore: 50,
        matchTier: 'Explore Match',
        whyItMatches: ['Complete your profile to unlock customized insights'],
        strongSkills: [],
        developingSkills: [],
        missingSkills: career.requiredSkills.map(s => s.name),
        scoreBreakdown: {
          interestScore: 50,
          skillScore: 50,
          educationScore: 50,
          preferenceScore: 50,
          goalScore: 50
        }
      }));
    }

    const studentSkillsMap = new Map<string, 'Beginner' | 'Intermediate' | 'Advanced'>();
    (profile.skills || []).forEach(s => {
      studentSkillsMap.set(s.name.toLowerCase().trim(), s.level);
    });

    // Extract categories & skills favored in assessment responses if any
    const assessmentFavoredCategories = new Set<string>();
    const assessmentFavoredSkills = new Set<string>();

    if (assessment && assessment.answers) {
      assessment.answers.forEach(ans => {
        const q = questions.find(question => question.id === ans.questionId);
        if (q) {
          ans.selectedOptionIds.forEach(optId => {
            const opt = q.options.find(o => o.id === optId);
            if (opt?.categoryAffinity) {
              assessmentFavoredCategories.add(opt.categoryAffinity.toLowerCase());
            }
            if (opt?.skillsAssociated) {
              opt.skillsAssociated.forEach(s => assessmentFavoredSkills.add(s.toLowerCase()));
            }
          });
        }
      });
    }

    const results: CareerMatchResult[] = careers.map(career => {
      // 1. Interest Match (30%)
      let interestHits = 0;
      const userInterests = (profile.interests || []).map(i => i.toLowerCase());
      career.alignedInterests.forEach(ci => {
        if (userInterests.includes(ci.toLowerCase())) interestHits++;
      });
      if (assessmentFavoredCategories.has(career.category.toLowerCase())) {
        interestHits += 2;
      }
      const interestScore = Math.min(
        100,
        Math.round((interestHits / Math.max(2, career.alignedInterests.length)) * 100)
      );

      // 2. Skill Match (30%)
      const strongSkills: string[] = [];
      const developingSkills: string[] = [];
      const missingSkills: string[] = [];

      let totalSkillPointsEarned = 0;
      const totalPossibleSkillPoints = career.requiredSkills.length * 10;

      career.requiredSkills.forEach(req => {
        const userLevel = studentSkillsMap.get(req.name.toLowerCase().trim());
        if (userLevel === 'Advanced') {
          strongSkills.push(req.name);
          totalSkillPointsEarned += 10;
        } else if (userLevel === 'Intermediate') {
          strongSkills.push(req.name);
          totalSkillPointsEarned += req.minimumLevel === 'Advanced' ? 7.5 : 10;
        } else if (userLevel === 'Beginner') {
          if (req.minimumLevel === 'Beginner') {
            strongSkills.push(req.name);
            totalSkillPointsEarned += 10;
          } else {
            developingSkills.push(req.name);
            totalSkillPointsEarned += 4;
          }
        } else {
          // Check if student has assessment affinity
          if (assessmentFavoredSkills.has(req.name.toLowerCase())) {
            developingSkills.push(req.name);
            totalSkillPointsEarned += 2.5;
          } else {
            missingSkills.push(req.name);
          }
        }
      });

      // Bonus for preferred skills
      career.preferredSkills.forEach(ps => {
        if (studentSkillsMap.has(ps.toLowerCase().trim())) {
          totalSkillPointsEarned += 3;
          if (!strongSkills.includes(ps)) strongSkills.push(ps);
        }
      });

      const skillScore = Math.min(
        100,
        Math.round((totalSkillPointsEarned / Math.max(10, totalPossibleSkillPoints)) * 100)
      );

      // 3. Education Match (15%)
      let educationScore = 40;
      const studentBranch = (profile.education?.branch || '').toLowerCase();
      const studentDegree = (profile.education?.degree || '').toLowerCase();
      const fitsBranch = career.educationFit.some(ef =>
        studentBranch.includes(ef.toLowerCase()) || ef.toLowerCase().includes(studentBranch)
      );
      const fitsDegree = career.educationFit.some(ef =>
        studentDegree.includes(ef.toLowerCase()) || ef.toLowerCase().includes(studentDegree)
      );
      if (fitsBranch) educationScore = 100;
      else if (fitsDegree) educationScore = 80;
      else if (profile.education?.level === 'Undergraduate' || profile.education?.level === 'Postgraduate') {
        educationScore = 60;
      }

      // 4. Preference Match (15%)
      let preferenceScore = 50;
      const userWorkStyle = profile.careerPreferences?.workStyle;
      if (userWorkStyle && career.workStyles.includes(userWorkStyle)) {
        preferenceScore += 30;
      }
      if (
        profile.careerPreferences?.preferredDomains?.some(d =>
          d.toLowerCase().includes(career.category.toLowerCase()) ||
          career.title.toLowerCase().includes(d.toLowerCase())
        )
      ) {
        preferenceScore += 20;
      }
      preferenceScore = Math.min(100, preferenceScore);

      // 5. Goal Alignment (10%)
      let goalScore = 60;
      const goals = (profile.careerPreferences?.careerGoals || '').toLowerCase();
      if (
        goals.includes(career.title.toLowerCase()) ||
        goals.includes(career.category.toLowerCase())
      ) {
        goalScore = 100;
      } else if (goals.length > 10) {
        goalScore = 75;
      }

      // Weighted Composite Score
      const weightedScore = Math.round(
        interestScore * 0.3 +
        skillScore * 0.3 +
        educationScore * 0.15 +
        preferenceScore * 0.15 +
        goalScore * 0.1
      );

      // Match Tier
      let matchTier: 'Strong Match' | 'Good Match' | 'Explore Match' = 'Explore Match';
      if (weightedScore >= 75) matchTier = 'Strong Match';
      else if (weightedScore >= 55) matchTier = 'Good Match';

      // Human-readable why it matches explanations
      const whyItMatches: string[] = [];
      if (interestHits > 0) {
        const matchedInterest = profile.interests.find(i =>
          career.alignedInterests.map(ai => ai.toLowerCase()).includes(i.toLowerCase())
        ) || career.alignedInterests[0];
        whyItMatches.push(`You selected ${matchedInterest} as a core interest`);
      }
      if (strongSkills.length > 0) {
        const sampleSkills = strongSkills.slice(0, 2).join(' and ');
        whyItMatches.push(`You already have proficiency in ${sampleSkills}`);
      }
      if (fitsBranch || fitsDegree) {
        whyItMatches.push(`Your education in ${profile.education.degree || profile.education.branch} directly complements this path`);
      }
      if (userWorkStyle && career.workStyles.includes(userWorkStyle)) {
        whyItMatches.push(`Supports your preferred ${userWorkStyle.toLowerCase()} working arrangement`);
      }
      if (assessmentFavoredCategories.has(career.category.toLowerCase())) {
        whyItMatches.push(`Your assessment answers revealed a natural aptitude for ${career.category} challenges`);
      }
      if (whyItMatches.length === 0) {
        whyItMatches.push(`Great foundation to transition into high-growth ${career.category} fields`);
      }

      return {
        career,
        matchScore: weightedScore,
        matchTier,
        whyItMatches,
        strongSkills,
        developingSkills,
        missingSkills,
        scoreBreakdown: {
          interestScore,
          skillScore,
          educationScore,
          preferenceScore,
          goalScore
        }
      };
    });

    // Sort by match score descending
    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Generates or switches a tailored 5-phase learning roadmap for a student and target career
   */
  public static async generateRoadmapForCareer(userId: string, careerId: string): Promise<Roadmap> {
    const career = await db.getCareerById(careerId);
    if (!career) throw new Error('Career not found');

    const profile = await db.getProfile(userId);
    const resources = await db.getResources();

    const studentSkills = new Set((profile?.skills || []).map(s => s.name.toLowerCase()));

    const items: RoadmapItem[] = [];
    let orderId = 1;

    career.typicalLearningPhases.forEach((phase) => {
      phase.skills.forEach(skillName => {
        const hasSkill = studentSkills.has(skillName.toLowerCase());
        const matchedResource = resources.find(r => r.skill.toLowerCase() === skillName.toLowerCase());

        items.push({
          id: `item-${Date.now()}-${orderId++}`,
          phase: phase.phase,
          phaseTitle: phase.title,
          title: `Master ${skillName} Fundamentals & Practical Applications`,
          description: `Learn core concepts, best practices, and build practical exercises for ${skillName}.`,
          skill: skillName,
          difficulty: phase.phase <= 2 ? 'Beginner' : phase.phase === 3 ? 'Intermediate' : 'Advanced',
          estimatedHours: 15 + phase.phase * 3,
          status: hasSkill ? 'completed' : 'pending',
          completedAt: hasSkill ? new Date().toISOString() : undefined,
          resourceId: matchedResource?.id
        });
      });
    });

    // If first item is not completed, mark it in-progress
    const firstPending = items.find(i => i.status === 'pending');
    if (firstPending) {
      firstPending.status = 'in-progress';
    }

    const completedCount = items.filter(i => i.status === 'completed').length;
    const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    const roadmap: Roadmap = {
      id: `roadmap-${userId}-${career.id}`,
      userId,
      careerId: career.id,
      careerTitle: career.title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      progressPercent,
      items
    };

    await db.saveRoadmap(roadmap);

    // Update target career in profile
    if (profile) {
      await db.updateProfile(userId, { targetCareerId: career.id });
    }

    // Log activity
    await db.logActivity(userId, 'Created Roadmap', `Generated personalized roadmap for ${career.title}`);
    await db.addNotification({
      userId,
      title: 'Roadmap Ready',
      message: `Your personalized 5-phase learning roadmap for ${career.title} is now active!`,
      link: '/roadmap',
      type: 'roadmap'
    });

    return roadmap;
  }
}
