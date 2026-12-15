CREATE TABLE public.stabilization_knowledge_modules (
 id text PRIMARY KEY,
 title text NOT NULL,
 domain text NOT NULL,
 original_summary text NOT NULL DEFAULT '',
 framework_tags text[] NOT NULL DEFAULT '{}',
 branch_schema jsonb NOT NULL DEFAULT '{}',
 sources jsonb NOT NULL DEFAULT '[]',
 verification_status text NOT NULL DEFAULT 'placeholder' CHECK (verification_status IN ('placeholder','source_link_checked','jurisdiction_reviewed')),
 jurisdiction text,
 reviewed_on date,
 requires_deadline_verification boolean NOT NULL DEFAULT true,
 version integer NOT NULL DEFAULT 1
);
COMMENT ON TABLE public.stabilization_knowledge_modules IS 'Public original reference summaries only. No personal information. Link checks do not constitute clinical or legal validation.';
GRANT SELECT ON public.stabilization_knowledge_modules TO anon, authenticated;
GRANT ALL ON public.stabilization_knowledge_modules TO service_role;
ALTER TABLE public.stabilization_knowledge_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public knowledge directory read" ON public.stabilization_knowledge_modules FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX stabilization_knowledge_domain_idx ON public.stabilization_knowledge_modules (domain);
INSERT INTO public.stabilization_knowledge_modules (id,title,domain,framework_tags) VALUES
('medical','Healthcare','physical',ARRAY['WHO ICF','rehabilitation']),
('mental-health','Mental health and peer support','mental',ARRAY['peer support','motivational interviewing']),
('disability','Disability and accessibility','physical',ARRAY['WHO ICF','rehabilitation']),
('housing','Housing','environmental',ARRAY['person-centered planning']),
('safety-dv','Domestic violence and safety','environmental',ARRAY['autonomy','safety']),
('judicial-reentry','Judicial reentry','environmental',ARRAY['reentry planning']),
('employment','Employment','environmental',ARRAY['rehabilitation']),
('education','Education','environmental',ARRAY['person-centered planning']),
('finances','Banking','environmental',ARRAY['consumer rights']),
('relationships','Relationships','social',ARRAY['peer support']),
('transportation','Transport','environmental',ARRAY['accessibility']),
('benefits','Benefits','environmental',ARRAY['consumer rights']),
('consumer-advocacy','Consumer and civil rights','environmental',ARRAY['civil rights']);