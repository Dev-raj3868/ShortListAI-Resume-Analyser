CREATE TABLE public.ai_monthly_usage (
  user_id uuid NOT NULL,
  feature text NOT NULL CHECK (feature IN ('resume_analysis', 'cover_letter_generation')),
  month_start date NOT NULL,
  PRIMARY KEY (user_id, feature, month_start)
);

ALTER TABLE public.ai_monthly_usage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ai_monthly_usage FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.ai_monthly_usage TO authenticated;

CREATE POLICY ai_monthly_usage_insert_own
  ON public.ai_monthly_usage
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.consume_free_monthly_ai_usage(p_feature text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_inserted integer;
BEGIN
  IF v_user_id IS NULL OR p_feature NOT IN ('resume_analysis', 'cover_letter_generation') THEN
    RETURN false;
  END IF;

  INSERT INTO public.ai_monthly_usage (user_id, feature, month_start)
  VALUES (v_user_id, p_feature, date_trunc('month', now())::date)
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  RETURN v_inserted = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_free_monthly_ai_usage(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_free_monthly_ai_usage(text) TO authenticated;