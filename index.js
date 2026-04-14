const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// username = "coffee-monster";
// password = ErFgVmhPVcTbi0eS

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
 

    
     app.post("/coffees", async (req, res) => {
      console.log("object", req.body);
      const newCoffee = req.body;
      const result = await coffeeCollection.insertOne(newCoffee);
      res.send(result);
    });

    app.put("/coffees/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) }; 
      const options = { upsert: true };
      const updatedCoffee = req.body;
      const coffee = {  
        $set:  updatedCoffee
      };
      const result = await coffeeCollection.updateOne(
        filter,
        coffee,
        options,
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
        $set:  updatedUser
      };
      const result = await userCollection.updateOne(
        filter,
        user 
      );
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