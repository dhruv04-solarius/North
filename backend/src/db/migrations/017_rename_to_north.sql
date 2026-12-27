-- Rename existing starter content from the old project name
UPDATE users SET name = 'North Official', username = 'north', email = 'hello@north.local',
  bio = REPLACE(bio, 'Moth', 'North') WHERE email = 'hello@moth.local';
UPDATE products SET title = REPLACE(title, 'Moth', 'North'), description = REPLACE(description, 'Moth', 'North');
UPDATE blog_posts SET title = REPLACE(title, 'Moth', 'North'), excerpt = REPLACE(excerpt, 'Moth', 'North'), content = REPLACE(content, 'Moth', 'North');
