// ---------------------------------
// Boilerplate Code to Set Up Server
// ---------------------------------

import express from "express";
import pg from "pg";
import config from "./config.js";

const app = express();
app.use(express.json());

const port = 3000;


// ---------------------------------
// Database Connection
// ---------------------------------

// connect to the PostgreSQL database

const db = new pg.Client({
  connectionString: config.databaseUrl,
  ssl: {
    rejectUnauthorized: false,
  },
});


// ---------------------------------
// Helper Functions
// ---------------------------------

// 1. getAllAnimals()
// Returns all animals from the database

async function getAllAnimals() {
  const result = await db.query(
    "SELECT * FROM animals ORDER BY id"
  );
  return result.rows;
}


// 2. getOneAnimalByName(name)
// Returns one animal matching the name

async function getOneAnimalByName(name) {
  const result = await db.query(
    "SELECT * FROM animals WHERE name = $1",
    [name]
  );
  return result.rows[0];
}


// 3. getOneAnimalById(id)
// Returns one animal by id

async function getOneAnimalById(id) {
  const result = await db.query(
    "SELECT * FROM animals WHERE id = $1",
    [id]
  );
  return result.rows[0];
}


// 4. getNewestAnimal()
// Returns the most recently added animal

async function getNewestAnimal() {
  const result = await db.query(
    "SELECT * FROM animals ORDER BY id DESC LIMIT 1"
  );
  return result.rows[0];
}


// 5. 🌟 BONUS CHALLENGE — getAllMammals()
// Returns all animals where category = 'mammal'

async function getAllMammals() {
  const result = await db.query(
    "SELECT * FROM animals WHERE category = 'mammal'"
  );
  return result.rows;
}


// 6. 🌟 BONUS CHALLENGE — getAnimalsByCategory(category)
// Returns animals matching a category

async function getAnimalsByCategory(category) {
  const result = await db.query(
    "SELECT * FROM animals WHERE category = $1",
    [category]
  );
  return result.rows;
}


// 7. deleteOneAnimal(id)
// Deletes one animal by id

async function deleteOneAnimal(id) {

  const animal = await getOneAnimalById(id);

  if (!animal) return null;

  await db.query(
    "DELETE FROM animals WHERE id = $1",
    [id]
  );

  return animal;
}


// 8. addOneAnimal(name, category, can_fly, lives_in)
// Adds one animal to the database

async function addOneAnimal(name, category, can_fly, lives_in) {

  const result = await db.query(
    "INSERT INTO animals (name, category, can_fly, lives_in) VALUES ($1,$2,$3,$4) RETURNING *",
    [name, category, can_fly, lives_in]
  );

  return result.rows[0];
}


// 9. updateOneAnimalName(id, newName)
// Updates an animal's name

async function updateOneAnimalName(id, newName) {
    await db.query(
      "UPDATE animals SET name = $1 WHERE id = $2", [newName, id]
    )
  }


// 10. updateOneAnimalCategory(id, newCategory)
// Updates an animal's category

async function updateOneAnimalCategory(id, newCategory) {

  const result = await db.query(
    "UPDATE animals SET category = $1 WHERE id = $2 RETURNING *",
    [newCategory, id]
  );

  return result.rows[0];
}


// 11. 🌟 BONUS CHALLENGE — addManyAnimals(animals)
// Adds multiple animals to the database

async function addManyAnimals(animals) {

  for (const animal of animals) {

    await db.query(
      "INSERT INTO animals (name, category, can_fly, lives_in) VALUES ($1,$2,$3,$4)",
      [animal.name, animal.category, animal.can_fly, animal.lives_in]
    );

  }

}


// ---------------------------------
// API Endpoints
// ---------------------------------

// 1. GET /get-all-animals

app.get("/get-all-animals", async (req, res) => {

  const animals = await getAllAnimals();

  res.json(animals);

});


// 2. GET /get-one-animal-by-name/:name

app.get("/get-one-animal-by-name/:name", async (req, res) => {

  const name = req.params.name;

  const animal = await getOneAnimalByName(name);

  res.json(animal);

});


// 3. GET /get-one-animal-by-id/:id

app.get("/get-one-animal-by-id/:id", async (req, res) => {

  const id = req.params.id;

  const animal = await getOneAnimalById(id);

  res.json(animal);

});


// 4. GET /get-newest-animal

app.get("/get-newest-animal", async (req, res) => {

  const animal = await getNewestAnimal();

  res.json(animal);

});


// 5. 🌟 BONUS CHALLENGE — GET /get-all-mammals

app.get("/get-all-mammals", async (req, res) => {

  const mammals = await getAllMammals();

  res.json(mammals);

});


// 6. 🌟 BONUS CHALLENGE — GET /get-animals-by-category/:category

app.get("/get-animals-by-category/:category", async (req, res) => {

  const category = req.params.category;

  const animals = await getAnimalsByCategory(category);

  res.json(animals);

});


// 7. POST /delete-one-animal/:id

app.post("/delete-one-animal/:id", async (req, res) => {

  const id = req.params.id;

  const animal = await deleteOneAnimal(id);

  if (!animal) {
    res.status(404).send("Animal not found");
    return;
  }

  res.send(`Success! ${animal.name} was deleted!`);

});


// 8. POST /add-one-animal

app.post("/add-one-animal", async (req, res) => {

  const { name, category, can_fly, lives_in } = req.body;

  const animal = await addOneAnimal(name, category, can_fly, lives_in);

  res.send(`Success! ${animal.name} was added!`);

});


// 9. POST /update-one-animal-name

app.post("/update-one-animal-name", async (req, res) => {

  const { id, newName } = req.body;

  await updateOneAnimalName(id, newName);

  res.send("Success! The animal's name was updated!");

});


// 10. POST /update-one-animal-category

app.post("/update-one-animal-category", async (req, res) => {

  const { id, newCategory } = req.body;

  await updateOneAnimalCategory(id, newCategory);

  res.send("Success! The animal's category was updated!");

});


// 11. 🌟 BONUS CHALLENGE — POST /add-many-animals

app.post("/add-many-animals", async (req, res) => {

  const { animals } = req.body;

  await addManyAnimals(animals);

  res.send("Success! The animals were added!");

});


// ---------------------------------
// Start Server After Database Connects
// ---------------------------------

async function startServer() {

  await db.connect();

  console.log("Database connected successfully");

  app.listen(port, () => {

    console.log(`Server is listening on port ${port}`);

  });

}

startServer();