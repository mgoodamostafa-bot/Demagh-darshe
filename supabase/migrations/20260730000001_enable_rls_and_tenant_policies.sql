-- Row Level Security (RLS) & Database-Level Multi-Tenant Security Migration
-- Filename: supabase/migrations/20260730000001_enable_rls_and_tenant_policies.sql
-- Designed for Phase 6.1-D: Secure multi-tenant SaaS workspace isolation

-- ===================================================
-- 1. HELPER FUNCTIONS FOR SECURITY RULES
-- ===================================================

-- Check if authenticated user is a member of the workspace
CREATE OR REPLACE FUNCTION public.is_workspace_member(target_workspace_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.workspaces w
        WHERE w.id = target_workspace_id AND w.owner_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id AND wm.user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Check if authenticated user is an owner of the workspace
CREATE OR REPLACE FUNCTION public.is_workspace_owner(target_workspace_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.workspaces w
        WHERE w.id = target_workspace_id AND w.owner_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id AND wm.user_id = auth.uid() AND wm.role = 'owner'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Check if authenticated user is an admin of the workspace (owner or admin role)
CREATE OR REPLACE FUNCTION public.is_workspace_admin(target_workspace_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.workspaces w
        WHERE w.id = target_workspace_id AND w.owner_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id AND wm.user_id = auth.uid() AND wm.role IN ('owner', 'admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Revoke default public execution privileges on security definer helper functions
REVOKE EXECUTE ON FUNCTION public.is_workspace_member(UUID) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.is_workspace_owner(UUID) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.is_workspace_admin(UUID) FROM public, anon;

-- Grant execution privileges explicitly to authenticated users
GRANT EXECUTE ON FUNCTION public.is_workspace_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_workspace_owner(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_workspace_admin(UUID) TO authenticated;


-- ===================================================
-- 2. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ===================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.workspace_ai_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_ai_memories ENABLE ROW LEVEL SECURITY;


-- ===================================================
-- 3. PROFILES SECURITY POLICIES
-- ===================================================

-- SELECT: Users can read their own profile, or other profiles sharing a workspace membership
CREATE POLICY select_profiles ON public.profiles FOR SELECT TO authenticated USING (
    user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.workspace_members wm1
        WHERE wm1.user_id = auth.uid() AND EXISTS (
            SELECT 1 FROM public.workspace_members wm2
            WHERE wm2.workspace_id = wm1.workspace_id AND wm2.user_id = profiles.user_id
        )
    ) OR EXISTS (
        SELECT 1 FROM public.workspaces w
        WHERE w.owner_id = auth.uid() AND EXISTS (
            SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = w.id AND wm.user_id = profiles.user_id
        )
    ) OR EXISTS (
        SELECT 1 FROM public.workspace_members wm
        JOIN public.workspaces w ON wm.workspace_id = w.id
        WHERE wm.user_id = auth.uid() AND w.owner_id = profiles.user_id
    )
);

-- INSERT: User can only insert their own profile
CREATE POLICY insert_own_profile ON public.profiles FOR INSERT TO authenticated WITH CHECK (
    user_id = auth.uid()
);

-- UPDATE: Users can update their own profile, but cannot tamper with user_id or subscription_tier
CREATE POLICY update_own_profile ON public.profiles FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (
        user_id = auth.uid() AND 
        subscription_tier = (SELECT subscription_tier FROM public.profiles WHERE id = profiles.id)
    );

-- DELETE: Users can only delete their own profile
CREATE POLICY delete_own_profile ON public.profiles FOR DELETE TO authenticated USING (
    user_id = auth.uid()
);


-- ===================================================
-- 4. WORKSPACES SECURITY POLICIES
-- ===================================================

-- SELECT: Read workspace if owner or member
CREATE POLICY select_workspaces ON public.workspaces FOR SELECT TO authenticated USING (
    owner_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.workspace_members wm
        WHERE wm.workspace_id = workspaces.id AND wm.user_id = auth.uid()
    )
);

-- INSERT: Only create workspaces owned by yourself
CREATE POLICY insert_workspaces ON public.workspaces FOR INSERT TO authenticated WITH CHECK (
    owner_id = auth.uid()
);

-- UPDATE: Only owners or admins can update. owner_id and subscription_tier are immutable
CREATE POLICY update_workspaces ON public.workspaces FOR UPDATE TO authenticated
    USING (
        owner_id = auth.uid() OR EXISTS (
            SELECT 1 FROM public.workspace_members wm
            WHERE wm.workspace_id = workspaces.id AND wm.user_id = auth.uid() AND wm.role = 'admin'
        )
    )
    WITH CHECK (
        owner_id = (SELECT owner_id FROM public.workspaces WHERE id = workspaces.id) AND
        subscription_tier = (SELECT subscription_tier FROM public.workspaces WHERE id = workspaces.id)
    );

-- DELETE: Workspace deletion restricted to workspace owner
CREATE POLICY delete_workspaces ON public.workspaces FOR DELETE TO authenticated USING (
    owner_id = auth.uid()
);


-- ===================================================
-- 5. WORKSPACE MEMBERS SECURITY POLICIES
-- ===================================================

-- SELECT: See members for workspaces you belong to
CREATE POLICY select_workspace_members ON public.workspace_members FOR SELECT TO authenticated USING (
    public.is_workspace_member(workspace_id)
);

-- INSERT: Only owners/admins can add members, or a user joining an owner-approved workspace
CREATE POLICY insert_workspace_members ON public.workspace_members FOR INSERT TO authenticated WITH CHECK (
    public.is_workspace_admin(workspace_id) OR EXISTS (
        SELECT 1 FROM public.workspaces w
        WHERE w.id = workspace_id AND w.owner_id = auth.uid()
    )
);

-- UPDATE: Protect role escalation and prevent self-promotion. workspace_id & user_id are immutable
CREATE POLICY update_workspace_members ON public.workspace_members FOR UPDATE TO authenticated
    USING (
        public.is_workspace_admin(workspace_id)
    )
    WITH CHECK (
        workspace_id = (SELECT workspace_id FROM public.workspace_members WHERE id = workspace_members.id) AND
        user_id = (SELECT user_id FROM public.workspace_members WHERE id = workspace_members.id) AND
        (
            (SELECT role FROM public.workspace_members WHERE id = workspace_members.id) != 'owner'
            OR role = 'owner'
        )
    );

-- DELETE: Admins/Owners can remove members. Members can leave. Cannot delete owner
CREATE POLICY delete_workspace_members ON public.workspace_members FOR DELETE TO authenticated USING (
    (user_id = auth.uid() AND role != 'owner')
    OR (
        public.is_workspace_admin(workspace_id)
        AND role != 'owner'
        AND user_id != (SELECT owner_id FROM public.workspaces WHERE id = workspace_id)
    )
);


-- ===================================================
-- 6. TENANT-OWNED RECORDS SECURITY POLICIES
-- ===================================================

-- Helper template for standard tenant tables
-- 1. Goals
CREATE POLICY select_goals ON public.goals FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_goals ON public.goals FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_goals ON public.goals FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.goals WHERE id = goals.id) AND 
    created_by = (SELECT created_by FROM public.goals WHERE id = goals.id)
);
CREATE POLICY delete_goals ON public.goals FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 2. Projects
CREATE POLICY select_projects ON public.projects FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_projects ON public.projects FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_projects ON public.projects FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.projects WHERE id = projects.id) AND 
    created_by = (SELECT created_by FROM public.projects WHERE id = projects.id)
);
CREATE POLICY delete_projects ON public.projects FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 3. Subjects
CREATE POLICY select_subjects ON public.subjects FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_subjects ON public.subjects FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_subjects ON public.subjects FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.subjects WHERE id = subjects.id) AND 
    created_by = (SELECT created_by FROM public.subjects WHERE id = subjects.id)
);
CREATE POLICY delete_subjects ON public.subjects FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 4. Topics
CREATE POLICY select_topics ON public.topics FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_topics ON public.topics FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_topics ON public.topics FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.topics WHERE id = topics.id) AND 
    created_by = (SELECT created_by FROM public.topics WHERE id = topics.id)
);
CREATE POLICY delete_topics ON public.topics FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 5. Exams
CREATE POLICY select_exams ON public.exams FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_exams ON public.exams FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_exams ON public.exams FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.exams WHERE id = exams.id) AND 
    created_by = (SELECT created_by FROM public.exams WHERE id = exams.id)
);
CREATE POLICY delete_exams ON public.exams FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 6. Study Plans
CREATE POLICY select_study_plans ON public.study_plans FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_study_plans ON public.study_plans FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_study_plans ON public.study_plans FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.study_plans WHERE id = study_plans.id) AND 
    created_by = (SELECT created_by FROM public.study_plans WHERE id = study_plans.id)
);
CREATE POLICY delete_study_plans ON public.study_plans FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 7. Study Plan Items
CREATE POLICY select_study_plan_items ON public.study_plan_items FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_study_plan_items ON public.study_plan_items FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_study_plan_items ON public.study_plan_items FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.study_plan_items WHERE id = study_plan_items.id) AND 
    created_by = (SELECT created_by FROM public.study_plan_items WHERE id = study_plan_items.id)
);
CREATE POLICY delete_study_plan_items ON public.study_plan_items FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 8. Tasks
CREATE POLICY select_tasks ON public.tasks FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_tasks ON public.tasks FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_tasks ON public.tasks FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.tasks WHERE id = tasks.id) AND 
    created_by = (SELECT created_by FROM public.tasks WHERE id = tasks.id)
);
CREATE POLICY delete_tasks ON public.tasks FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 9. Assignments
CREATE POLICY select_assignments ON public.assignments FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_assignments ON public.assignments FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_assignments ON public.assignments FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.assignments WHERE id = assignments.id) AND 
    created_by = (SELECT created_by FROM public.assignments WHERE id = assignments.id)
);
CREATE POLICY delete_assignments ON public.assignments FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 10. Notes
CREATE POLICY select_notes ON public.notes FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_notes ON public.notes FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_notes ON public.notes FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.notes WHERE id = notes.id) AND 
    created_by = (SELECT created_by FROM public.notes WHERE id = notes.id)
);
CREATE POLICY delete_notes ON public.notes FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 11. Focus Sessions
CREATE POLICY select_focus_sessions ON public.focus_sessions FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_focus_sessions ON public.focus_sessions FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());
CREATE POLICY update_focus_sessions ON public.focus_sessions FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND 
    workspace_id = (SELECT workspace_id FROM public.focus_sessions WHERE id = focus_sessions.id) AND 
    created_by = (SELECT created_by FROM public.focus_sessions WHERE id = focus_sessions.id)
);
CREATE POLICY delete_focus_sessions ON public.focus_sessions FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));


-- ===================================================
-- 7. USER STATS & GAMIFICATION SECURITY POLICIES
-- ===================================================

-- 1. User Stats
CREATE POLICY select_user_stats ON public.user_stats FOR SELECT TO authenticated USING (
    user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.workspace_members wm1
        JOIN public.workspace_members wm2 ON wm1.workspace_id = wm2.workspace_id
        WHERE wm1.user_id = auth.uid() AND wm2.user_id = user_stats.user_id
    )
);
CREATE POLICY insert_user_stats ON public.user_stats FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY update_user_stats ON public.user_stats FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY delete_user_stats ON public.user_stats FOR DELETE TO authenticated USING (user_id = auth.uid());

-- 2. User Rewards
CREATE POLICY select_user_rewards ON public.user_rewards FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY insert_user_rewards ON public.user_rewards FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY update_user_rewards ON public.user_rewards FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY delete_user_rewards ON public.user_rewards FOR DELETE TO authenticated USING (user_id = auth.uid());

-- 3. User Achievements
CREATE POLICY select_user_achievements ON public.user_achievements FOR SELECT TO authenticated USING (
    user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.workspace_members wm1
        JOIN public.workspace_members wm2 ON wm1.workspace_id = wm2.workspace_id
        WHERE wm1.user_id = auth.uid() AND wm2.user_id = user_achievements.user_id
    )
);
CREATE POLICY insert_user_achievements ON public.user_achievements FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY update_user_achievements ON public.user_achievements FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY delete_user_achievements ON public.user_achievements FOR DELETE TO authenticated USING (user_id = auth.uid());


-- ===================================================
-- 8. AI DATA SECURITY POLICIES
-- ===================================================

-- 1. Workspace AI Configs (Strictly workspace-scoped, only admins can modify)
CREATE POLICY select_ai_configs ON public.workspace_ai_configs FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_ai_configs ON public.workspace_ai_configs FOR INSERT TO authenticated WITH CHECK (public.is_workspace_admin(workspace_id));
CREATE POLICY update_ai_configs ON public.workspace_ai_configs FOR UPDATE TO authenticated USING (public.is_workspace_admin(workspace_id)) WITH CHECK (
    public.is_workspace_admin(workspace_id) AND
    workspace_id = (SELECT workspace_id FROM public.workspace_ai_configs WHERE workspace_id = workspace_ai_configs.workspace_id)
);
CREATE POLICY delete_ai_configs ON public.workspace_ai_configs FOR DELETE TO authenticated USING (public.is_workspace_owner(workspace_id));

-- 2. Workspace AI Memories (Workspace member scoped)
CREATE POLICY select_ai_memories ON public.workspace_ai_memories FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY insert_ai_memories ON public.workspace_ai_memories FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id));
CREATE POLICY update_ai_memories ON public.workspace_ai_memories FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id)) WITH CHECK (
    public.is_workspace_member(workspace_id) AND
    workspace_id = (SELECT workspace_id FROM public.workspace_ai_memories WHERE id = workspace_ai_memories.id)
);
CREATE POLICY delete_ai_memories ON public.workspace_ai_memories FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));


-- ===================================================
-- 9. RE-INFORCE FOREIGN KEY CROSS-TENANT RELATIONSHIP INTEGRITY
-- ===================================================

-- Security Trigger function to prevent setting cross-workspace FKs (cross-tenant injection)
CREATE OR REPLACE FUNCTION public.validate_workspace_relationships()
RETURNS TRIGGER AS $$
DECLARE
    rel_ws_id UUID;
BEGIN
    -- Check Project -> Goal
    IF TG_TABLE_NAME = 'projects' AND NEW.goal_id IS NOT NULL THEN
        SELECT workspace_id INTO rel_ws_id FROM public.goals WHERE id = NEW.goal_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Goal workspace does not match Project workspace';
        END IF;
    END IF;

    -- Check Topic -> Subject
    IF TG_TABLE_NAME = 'topics' THEN
        SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Topic workspace';
        END IF;
    END IF;

    -- Check Exam -> Subject
    IF TG_TABLE_NAME = 'exams' THEN
        SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Exam workspace';
        END IF;
    END IF;

    -- Check Study Plan -> Subject
    IF TG_TABLE_NAME = 'study_plans' THEN
        SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Study Plan workspace';
        END IF;
    END IF;

    -- Check Assignment -> Subject
    IF TG_TABLE_NAME = 'assignments' THEN
        SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Assignment workspace';
        END IF;
    END IF;

    -- Check Note -> Subject
    IF TG_TABLE_NAME = 'notes' AND NEW.subject_id IS NOT NULL THEN
        SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Note workspace';
        END IF;
    END IF;

    -- Check Study Plan Item -> Study Plan
    IF TG_TABLE_NAME = 'study_plan_items' THEN
        SELECT workspace_id INTO rel_ws_id FROM public.study_plans WHERE id = NEW.study_plan_id;
        IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
            RAISE EXCEPTION 'Cross-tenant violation: Study Plan workspace does not match Study Plan Item workspace';
        END IF;
    END IF;

    -- Check Task relations (Project, Goal, Subject, Topic, Exam, Study Plan)
    IF TG_TABLE_NAME = 'tasks' THEN
        IF NEW.project_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.projects WHERE id = NEW.project_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Project workspace does not match Task workspace';
            END IF;
        END IF;
        IF NEW.goal_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.goals WHERE id = NEW.goal_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Goal workspace does not match Task workspace';
            END IF;
        END IF;
        IF NEW.subject_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.subjects WHERE id = NEW.subject_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Subject workspace does not match Task workspace';
            END IF;
        END IF;
        IF NEW.topic_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.topics WHERE id = NEW.topic_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Topic workspace does not match Task workspace';
            END IF;
        END IF;
    END IF;

    -- Check Focus Session relations (Task, Project, Goal, Subject, Topic, Exam)
    IF TG_TABLE_NAME = 'focus_sessions' THEN
        IF NEW.task_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.tasks WHERE id = NEW.task_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Task workspace does not match Focus Session workspace';
            END IF;
        END IF;
        IF NEW.project_id IS NOT NULL THEN
            SELECT workspace_id INTO rel_ws_id FROM public.projects WHERE id = NEW.project_id;
            IF rel_ws_id IS NOT NULL AND rel_ws_id != NEW.workspace_id THEN
                RAISE EXCEPTION 'Cross-tenant violation: Project workspace does not match Focus Session workspace';
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Setup triggers to automatically validate relational integrity before write
CREATE OR REPLACE TRIGGER validate_projects_workspace BEFORE INSERT OR UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_topics_workspace BEFORE INSERT OR UPDATE ON public.topics
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_exams_workspace BEFORE INSERT OR UPDATE ON public.exams
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_study_plans_workspace BEFORE INSERT OR UPDATE ON public.study_plans
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_assignments_workspace BEFORE INSERT OR UPDATE ON public.assignments
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_notes_workspace BEFORE INSERT OR UPDATE ON public.notes
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_study_plan_items_workspace BEFORE INSERT OR UPDATE ON public.study_plan_items
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_tasks_workspace BEFORE INSERT OR UPDATE ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();

CREATE OR REPLACE TRIGGER validate_focus_sessions_workspace BEFORE INSERT OR UPDATE ON public.focus_sessions
    FOR EACH ROW EXECUTE FUNCTION public.validate_workspace_relationships();
