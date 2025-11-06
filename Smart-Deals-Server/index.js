const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster05.y936vo3.mongodb.net/?appName=Cluster05`;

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
    const db = client.db("smart_deals_db");
    const productCollection = db.collection("products");
    const bidCollection = db.collection("bids");
    const userCollection = db.collection("users");

    //post user------------------------------------------------
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      const email = newUser.email;
      const query = { email: email };
      const existingUser = await userCollection.findOne(query);
      if (existingUser) {
        res.send("User already exists!");
      } else {
        const result = await userCollection.insertOne(newUser);
        res.send(result);
      }
    });

    // get products--------------------------------------------
    app.get("/products", async (req, res) => {
      const result = await productCollection.find().toArray();
      res.send(result);
    });

    // get product
    app.get("/product/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.findOne(query);
      res.send(result);
    });

    //get latest products
    app.get("/latest-products", async (req, res) => {
      const cursor = productCollection.find().sort({ created_at: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    //post product
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productCollection.insertOne(newProduct);
      res.send(result);
    });

    //post products
    app.post("/products", async (req, res) => {
      const products = req.body;
      const result = await productCollection.insertMany(products);
      res.send(result);
    });

    //put product
    app.put("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updatedProduct = req.body;
      const update = { $set: { name: updatedProduct.name } };
      const result = await productCollection.updateOne(query, update);
      res.send(result);
    });

    //patch
    app.patch("/products", async (req, res) => {
      const updatedProduct = req.body;
      const update = { $set: { updatedProduct } };
      const result = await productCollection.updateMany(update);
      res.send(result);
    });

    //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    //delete products                                         !!
    // app.delete('/products', async (req, res)=>{            !!
    //   const result = await productCollection.deleteMany({})!!
    //   res.send(result)                                     !!
    // })                                                     !!
    //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

    //delete product
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.deleteOne(query);
      res.send(result);
    });

    //bid products----------------------------------------------
    app.get("/bids", async (req, res) => {
      const result = await bidCollection.find().toArray();
      res.send(result);
    });

    // bid post
    app.post("/bids", async (req, res) => {
      const newBid = req.body;
      const result = await bidCollection.insertOne(newBid);
      res.send(result);
    });

    // Product bid get
    app.get("/product/bids/:productId", async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Smart-Deals server is Running on port ${port}`);
});
