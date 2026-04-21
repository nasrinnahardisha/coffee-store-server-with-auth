const express = require("express");
const app = express();
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/Images", express.static("public/Images"));

// storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/Images"); // folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.jdtyh.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const coffeeCollection = client.db("coffeeDB").collection("coffees");
    const userCollection = client.db("coffeeDB").collection("users");

    app.get("/coffees", async (req, res) => {
      const result = await coffeeCollection.find().toArray();
      res.send(result);
    });

    app.get("/coffees/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await coffeeCollection.findOne(query);
      res.send(result);
    });
    app.post("/coffees", upload.single("photo"), async (req, res) => {
      try {
        console.log("BODY:", req.body);
        console.log("FILE:", req.file); // 👈 ADD THIS

        if (!req.file) {
          return res.status(400).send({ error: "No file uploaded" });
        }

        const newCoffee = {
          name: req.body.name,
          quantity: req.body.quantity,
          supplier: req.body.supplier,
          taste: req.body.taste,
          price: req.body.price,
          details: req.body.details,
          photo: req.file.filename,
        };

        const result = await coffeeCollection.insertOne(newCoffee);
        res.send(result);
      } catch (err) {
        console.log("ERROR:", err);
        res.status(500).send({ error: err.message });
      }
    });

    //  app.post("/coffees", async (req, res) => {
    //   console.log("object", req.body);
    //   const newCoffee = req.body;
    //   const result = await coffeeCollection.insertOne(newCoffee);
    //   res.send(result);
    // });

    // app.put("/coffees/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const filter = { _id: new ObjectId(id) };
    //   const options = { upsert: true };
    //   const updatedCoffee = req.body;
    //   const coffee = {
    //     $set:  updatedCoffee
    //   };
    //   const result = await coffeeCollection.updateOne(
    //     filter,
    //     coffee,
    //     options,
    //   );
    //   res.send(result);
    // });

    app.put("/coffees/:id", upload.single("photo"), async (req, res) => {
      const id = req.params.id;

      const updatedData = {
        ...req.body,
      };

      if (req.file) {
        updatedData.photo = req.file.filename;
      }

      const result = await coffeeCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData },
      );

      res.send(result);
    });

    app.delete("/coffees/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await coffeeCollection.deleteOne(query);
      res.send(result);
    });

    app.get("/users", async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    });

    app.patch("/users", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const updatedUser = req.body;
      const user = {
        $set: updatedUser,
      };
      const result = await userCollection.updateOne(filter, user);
      res.send(result);
    });

    app.post("/users", async (req, res) => {
      console.log("object", req.body);
      const userProfile = req.body;
      const result = await userCollection.insertOne(userProfile);
      res.send(result);
    });
    // Send a ping to confirm a successful connection

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port simple-curd-server ${port}`);
});
app.get("/", (req, res) => {
  res.send("Coffee Server Running ☕");
});
