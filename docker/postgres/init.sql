-- Runs once, when the Postgres volume is first created.
-- To re-run: `npm run db:reset`.
-- Will be replaced by migrations before the first AWS deploy.

-- Entities -------------------------------------------------------------------

CREATE TABLE courses (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX courses_name_key ON courses (lower(name));

CREATE TABLE cuisines (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX cuisines_name_key ON cuisines (lower(name));

-- A recipe has at most one cuisine; NULL means none.
CREATE TABLE recipes (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  course_id  INTEGER NOT NULL REFERENCES courses (id) ON DELETE RESTRICT,
  cuisine_id INTEGER REFERENCES cuisines (id) ON DELETE RESTRICT
);
CREATE INDEX recipes_course_id_idx ON recipes (course_id);
CREATE INDEX recipes_cuisine_id_idx ON recipes (cuisine_id);

-- Instances of a recipe: the same dish made slightly differently (e.g. crock pot versus oven).
CREATE TABLE recipe_instances (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipe_id  INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Also serves as the index for recipe_id lookups.
CREATE UNIQUE INDEX recipe_instances_recipe_id_name_key ON recipe_instances (recipe_id, lower(name));

-- Groups of interchangeable ingredients (fish: salmon, cod). Not ingredients themselves,
-- so recipes never use a category directly.
-- ex: allium -> green onion, red onion, shallot, garlic, leek, chive, etc
-- ex: fish -> cod, haddock, pollock, tilapia, etc
-- ex: meat (tender) -> chicken beast, pork tenderloin, beef filet
CREATE TABLE ingredient_categories (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX ingredient_categories_name_key ON ingredient_categories (lower(name));

-- An ingredient is in at most one category; NULL means none (e.g. egg).
CREATE TABLE ingredients (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT NOT NULL CHECK (btrim(name) <> ''),
  category_id INTEGER REFERENCES ingredient_categories (id) ON DELETE RESTRICT -- block deletion of category that an ingredient still uses
);
CREATE UNIQUE INDEX ingredients_name_key ON ingredients (lower(name));
CREATE INDEX ingredients_category_id_idx ON ingredients (category_id);

-- Measurement units (lb, cup, tbsp). One row per unit keeps spelling consistent.
CREATE TABLE units (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX units_name_key ON units (lower(name));

-- Relationships --------------------------------------------------------------
-- Composite PKs index (a, b); the extra index covers lookups from the b side.
-- Deleting an instance removes its links; deleting a referenced ingredient
-- is blocked until its links are removed.

CREATE TABLE recipe_instance_ingredients (
  recipe_instance_id INTEGER NOT NULL REFERENCES recipe_instances (id) ON DELETE RESTRICT,
  ingredient_id      INTEGER NOT NULL REFERENCES ingredients (id) ON DELETE RESTRICT,
  -- NULL quantity: unmeasured ("to taste"). NULL unit: a count ("3 carrots").
  quantity           NUMERIC CHECK (quantity > 0),
  unit_id            INTEGER REFERENCES units (id) ON DELETE RESTRICT,
  PRIMARY KEY (recipe_instance_id, ingredient_id),
  CHECK (unit_id IS NULL OR quantity IS NOT NULL) -- a unit needs a quantity
);
CREATE INDEX recipe_instance_ingredients_ingredient_id_idx ON recipe_instance_ingredients (ingredient_id);
CREATE INDEX recipe_instance_ingredients_unit_id_idx ON recipe_instance_ingredients (unit_id);

-- Seed -----------------------------------------------------------------------

INSERT INTO courses (name) VALUES ('Main'), ('Side'), ('Appetizer'), ('Dessert'), ('Drink');

INSERT INTO cuisines (name) VALUES ('American'), ('French');

INSERT INTO recipes (name, course_id, cuisine_id)
SELECT 'Beef Stew', co.id, cu.id
FROM courses co, cuisines cu
WHERE co.name = 'Main' AND cu.name = 'American';

INSERT INTO ingredient_categories (name) VALUES
  ('Poultry (Dark)'),
  ('Poultry (Light)'),
  ('Beef (Tough)'),
  ('Beef (Tender)'),
  ('Pork (Tough)'),
  ('Pork (Tender)'),
  ('Summer Squash'),
  ('Winter Squash'),
  ('Allium');

INSERT INTO ingredients (name, category_id)
SELECT v.name, c.id
FROM (VALUES
  ('Beef (Chuck)',     'Beef (Tough)'),
  ('Beef (Brisket)',   'Beef (Tough)'),
  ('Beef (Shank)',   'Beef (Tough)'),
  ('Chicken (Thigh)',  'Poultry (Dark)'),
  ('Shallot',          'Allium'),
  ('Pumpkin',          'Winter Squash'),
  ('Zucchini',          'Summer Squash')
) AS v(name, category)
JOIN ingredient_categories c ON c.name = v.category;

INSERT INTO units (name) VALUES ('lb');

INSERT INTO recipe_instances (recipe_id, name)
SELECT r.id, v.instance
FROM (VALUES
  ('Beef Stew', 'Oven'),
  ('Beef Stew', 'Crock Pot'),
  ('Beef Stew', 'Pressure Cooker')
) AS v(recipe, instance)
JOIN recipes r ON r.name = v.recipe;

-- one instance in this table for every ingredient used in a recipe instance
-- this one is doiong 2lbs for the ingredient for Beef Stew (Oven)
INSERT INTO recipe_instance_ingredients (recipe_instance_id, ingredient_id, quantity, unit_id)
SELECT ri.id, i.id, v.quantity, u.id
FROM (VALUES
  ('Beef Stew', 'Oven',      'Beef (Chuck)', 2,    'lb'),
  ('Beef Stew', 'Oven',      'Shallot',      3,    NULL),   -- a count: 3 shallots
  ('Beef Stew', 'Crock Pot', 'Beef (Chuck)', 2.5,  'lb'),
  ('Beef Stew', 'Crock Pot', 'Zucchini',     NULL, NULL)    -- unmeasured
) AS v(recipe, instance, ingredient, quantity, unit)
JOIN recipes r            ON r.name = v.recipe
JOIN recipe_instances ri  ON ri.recipe_id = r.id AND ri.name = v.instance
JOIN ingredients i        ON i.name = v.ingredient
LEFT JOIN units u         ON u.name = v.unit;

-- Test: one instance using all three Beef (Tough) ingredients.
INSERT INTO recipes (name, course_id, cuisine_id)
SELECT 'Three Beef Chili', co.id, cu.id
FROM courses co, cuisines cu
WHERE co.name = 'Main' AND cu.name = 'American';

INSERT INTO recipe_instances (recipe_id, name)
SELECT id, 'Stovetop' FROM recipes WHERE name = 'Three Beef Chili';

INSERT INTO recipe_instance_ingredients (recipe_instance_id, ingredient_id, quantity, unit_id)
SELECT ri.id, i.id, 1, u.id
FROM recipe_instances ri
JOIN recipes r     ON r.id = ri.recipe_id
JOIN ingredients i ON i.name IN ('Beef (Chuck)', 'Beef (Brisket)', 'Beef (Shank)')
JOIN units u       ON u.name = 'lb'
WHERE r.name = 'Three Beef Chili' AND ri.name = 'Stovetop';

