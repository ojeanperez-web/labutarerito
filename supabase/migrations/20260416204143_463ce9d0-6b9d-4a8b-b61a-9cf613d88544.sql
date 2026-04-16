-- Permitir que COORDINATOR também gerencie empreendimentos e fases
DROP POLICY IF EXISTS "Directors/Managers can manage projects" ON public.projects;
CREATE POLICY "Directors/Managers/Coordinators can manage projects"
ON public.projects
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
);

-- project_templates: incluir COORDINATOR no gerenciamento
DROP POLICY IF EXISTS "Directors/Managers can manage project templates" ON public.project_templates;
CREATE POLICY "Directors/Managers/Coordinators can manage project templates"
ON public.project_templates
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'DIRECTOR'::app_role)
  OR has_role(auth.uid(), 'MANAGER'::app_role)
  OR has_role(auth.uid(), 'COORDINATOR'::app_role)
);