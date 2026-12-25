-- Replace the Parivaar skills list with the new 100 skills.
-- Members keep their picks where an old skill matches a new one. Other old skills are removed.
begin;

create temp table new_skills(name text primary key);
insert into new_skills(name) values
  ('Public speaking'),
  ('Storytelling'),
  ('Debating'),
  ('Professional writing'),
  ('Leadership'),
  ('Negotiation'),
  ('Content writing'),
  ('Copywriting'),
  ('Video editing'),
  ('Photography'),
  ('Videography'),
  ('Graphic design'),
  ('Animation'),
  ('Scriptwriting'),
  ('Voice-over'),
  ('Social media management'),
  ('SEO'),
  ('Paid ads'),
  ('Email marketing'),
  ('Influencer marketing'),
  ('Content strategy'),
  ('Marketing analytics'),
  ('Community management'),
  ('Market research'),
  ('Programming'),
  ('Web development'),
  ('App development'),
  ('No-code tools'),
  ('AI tool usage'),
  ('Prompt writing'),
  ('UI/UX design'),
  ('Cybersecurity'),
  ('Cloud computing'),
  ('Excel'),
  ('PowerPoint'),
  ('Word'),
  ('Data analysis'),
  ('Data visualisation'),
  ('SQL'),
  ('Statistics'),
  ('Dashboards'),
  ('Accounting'),
  ('Sales'),
  ('Entrepreneurship'),
  ('Project management'),
  ('Event management'),
  ('Foreign languages'),
  ('Cooking'),
  ('Digital safety and etiquette'),
  ('Singing'),
  ('Guitar'),
  ('Keyboard or piano'),
  ('Music production and beat making'),
  ('Dance choreography'),
  ('Sketching and portraits'),
  ('Digital illustration'),
  ('Interior and room design'),
  ('Makeup artistry'),
  ('Acting and theatre'),
  ('Stand-up comedy'),
  ('Songwriting and rap'),
  ('Reels and Shorts creation'),
  ('Thumbnail design'),
  ('Motion graphics'),
  ('UGC ad creation'),
  ('AI image and video creation'),
  ('3D modelling (Blender)'),
  ('Game development'),
  ('Shopify store setup'),
  ('AI chatbot and agent building'),
  ('Notion setup and templates'),
  ('Live streaming'),
  ('Meme marketing'),
  ('Robotics'),
  ('Arduino and electronics'),
  ('3D printing'),
  ('CAD design'),
  ('PC building and repair'),
  ('Git and GitHub'),
  ('Competitive programming'),
  ('Machine learning projects'),
  ('Chess'),
  ('Yoga'),
  ('Gym training'),
  ('Badminton'),
  ('Table tennis'),
  ('Cricket'),
  ('Football'),
  ('Basketball'),
  ('Subject tutoring'),
  ('Entrance exam mentoring (JEE, NEET, CUET, CAT)'),
  ('Hackathon mentoring'),
  ('Quizzing'),
  ('Case competitions'),
  ('Pitch deck making'),
  ('Anchoring and emceeing'),
  ('Sponsorship outreach'),
  ('Study abroad application guidance'),
  ('Fashion styling'),
  ('Baking');

-- Old names that map onto a new skill
update expertise set name = 'Debating' where name = 'Debate'
  and not exists (select 1 from expertise where name = 'Debating');
update expertise set name = 'Community management' where name = 'Community Building'
  and not exists (select 1 from expertise where name = 'Community management');

-- Same skill, different capital letters (Public Speaking -> Public speaking)
update expertise e set name = n.name
  from new_skills n
  where lower(e.name) = lower(n.name) and e.name <> n.name
    and not exists (select 1 from expertise x where x.name = n.name);

-- Add every new skill that is still missing
insert into expertise(name)
  select name from new_skills where name not in (select name from expertise);

-- Remove all old skills that are not in the new list (members' tags for them go too)
delete from expertise where name not in (select name from new_skills);

commit;

select (select count(*) from expertise) as skills_now,
       (select count(*) from user_expertise) as member_tags_kept;
