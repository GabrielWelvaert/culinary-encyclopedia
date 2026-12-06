-- Runs once, when the Postgres volume is first created.
-- To re-run: `npm run db:reset`.
-- Will be replaced by migrations before the first AWS deploy.

-- Entities -------------------------------------------------------------------

CREATE TABLE courses (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX courses_name_key ON courses (lower(name));

CREATE TABLE recipes (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  course_id  INTEGER NOT NULL REFERENCES courses (id) ON DELETE RESTRICT
);
CREATE INDEX recipes_course_id_idx ON recipes (course_id);

CREATE TABLE cuisines (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL CHECK (btrim(name) <> '')
);
CREATE UNIQUE INDEX cuisines_name_key ON cuisines (lower(name));

-- Instances of a recipe: the same dish made slightly differently (e.g. crock pot versus oven).
-- An instance has at most one cuisine; NULL means none.
CREATE TABLE recipe_instances (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipe_id  INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
  name       TEXT NOT NULL CHECK (btrim(name) <> ''),
  cuisine_id INTEGER REFERENCES cuisines (id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Also serves as the index for recipe_id lookups.
CREATE UNIQUE INDEX recipe_instances_recipe_id_name_key ON recipe_instances (recipe_id, lower(name));
CREATE INDEX recipe_instances_cuisine_id_idx ON recipe_instances (cuisine_id);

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
  category_id INTEGER REFERENCES ingredient_categories (id) ON DELETE RESTRICT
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
  recipe_instance_id INTEGER NOT NULL REFERENCES recipe_instances (id) ON DELETE CASCADE,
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

INSERT INTO recipes (name, course_id)
SELECT 'Beef Stew', id FROM courses WHERE name = 'Main';

INSERT INTO cuisines (name) VALUES ('American'), ('French');

INSERT INTO ingredient_categories (name) VALUES ('Meat (tough)');

INSERT INTO ingredients (name, category_id)
SELECT 'Beef (chuck)', id FROM ingredient_categories WHERE name = 'Meat (tough)';

INSERT INTO units (name) VALUES ('lb');

INSERT INTO recipe_instances (recipe_id, name, cuisine_id)
SELECT r.id, 'Classic', c.id
FROM recipes r, cuisines c
WHERE r.name = 'Beef Stew' AND c.name = 'American';

-- one instance in this table for every ingredient used in a recipe instance
INSERT INTO recipe_instance_ingredients (recipe_instance_id, ingredient_id, quantity, unit_id)
SELECT ri.id, i.id, 2, u.id
FROM recipe_instances ri
JOIN recipes r ON r.id = ri.recipe_id
CROSS JOIN ingredients i
CROSS JOIN units u
WHERE r.name = 'Beef Stew' AND ri.name = 'Classic' AND i.name = 'Beef (chuck)' AND u.name = 'lb';
