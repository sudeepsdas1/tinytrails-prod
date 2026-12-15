-- Public, read-only buckets for curriculum illustrations and audio. Contains no personal data.
-- Writes happen only with the service key (no insert/update/delete policies are created).
insert into storage.buckets (id, name, public)
values ('content-art', 'content-art', true), ('content-audio', 'content-audio', true)
on conflict (id) do nothing;
