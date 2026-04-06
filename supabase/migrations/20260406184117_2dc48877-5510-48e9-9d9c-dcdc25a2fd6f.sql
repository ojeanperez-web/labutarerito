
-- Allow DIRECTOR to delete tasks
CREATE POLICY "Directors can delete tasks"
ON public.tasks FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'));

-- Allow DIRECTOR to delete profiles (manage users)
CREATE POLICY "Directors can delete profiles"
ON public.profiles FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'));

-- Allow DIRECTOR to delete user roles
CREATE POLICY "Directors can delete user roles"
ON public.user_roles FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'));

-- Allow DIRECTOR to delete notifications
CREATE POLICY "Directors can delete notifications"
ON public.notifications FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'DIRECTOR'));
