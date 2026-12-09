CREATE TABLE public.rate_limit_hits (
  id bigserial PRIMARY KEY,
  identifier text NOT NULL,
  endpoint text NOT NULL,
  hit_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rate_limit_hits_lookup_idx ON public.rate_limit_hits (identifier, endpoint, hit_at DESC);

GRANT ALL ON public.rate_limit_hits TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.rate_limit_hits_id_seq TO service_role;

ALTER TABLE public.rate_limit_hits ENABLE ROW LEVEL SECURITY;
-- No policies: table is only accessed by service_role via SECURITY DEFINER function.

CREATE OR REPLACE FUNCTION public.check_and_record_rate_limit(
  _identifier text,
  _endpoint text,
  _max_requests int,
  _window_seconds int
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cnt int;
BEGIN
  -- Opportunistic cleanup of stale rows (older than 1 hour)
  DELETE FROM public.rate_limit_hits
    WHERE hit_at < now() - interval '1 hour';

  SELECT count(*) INTO cnt
    FROM public.rate_limit_hits
    WHERE identifier = _identifier
      AND endpoint = _endpoint
      AND hit_at > now() - make_interval(secs => _window_seconds);

  IF cnt >= _max_requests THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limit_hits (identifier, endpoint)
    VALUES (_identifier, _endpoint);
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_record_rate_limit(text, text, int, int) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_and_record_rate_limit(text, text, int, int) FROM anon, authenticated;