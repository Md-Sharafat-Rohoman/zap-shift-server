const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fbc320v.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {

        // await client.connect(); 

        const db = client.db("zapShiftDB");
        const parcelsCollection = db.collection("parcels");

        app.get('/parcels', async (req, res) => {
            const parcels = await parcelsCollection.find().toArray();
            res.send(parcels);
        })
        // parcel api
        // app.get('/parcels', async (req, res) => {
        //     const query = {}
        //     const { email } = req.query;
        //     // /parcels?email=''&
        //     if (email) {
        //         query.senderEmail = email;
        //     }


        //     const cursor = parcelsCollection.find(query);
        //     const result = await cursor.toArray();
        //     res.send(result);
        // })

        // --- POST API ---
        app.post('/parcels', async (req, res) => {
            const parcel = req.body;
            const result = await parcelsCollection.insertOne(parcel);
            res.send(result);
        });

        app.get('/parcels', async (req, res) => {
            try {
                const userEmail = req.query.email;
                const query = userEmail ? { created_by: userEmail } : {};
                const options = {
                    sort: { createdAt: -1 },
                }
                const parcels = await parcelsCollection.find(query, options).toArray();
                res.send(parcels);
            }
            catch (error) {
                console.error('Error fetching parcels:', error);
                res.status(500).send({ message: 'Failed to get parcels' });
            }
        })

        // Parcel Delete API
        app.delete('/parcels/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const query = { _id: new ObjectId(id) };

                // ডিলিট অপারেশন চালানো
                const result = await parcelsCollection.deleteOne(query);

                // ফ্রন্টএন্ডে ফলাফল পাঠানো
                res.send(result);
            } catch (error) {
                console.error("Error deleting parcel:", error);
                res.status(500).send({ message: "Internal Server Error" });
            }
        });

        // --- GET API ---
        // app.get('/parcels', async (req, res) => {
        //     const result = await parcelsCollection.find().toArray();
        //     res.send(result);
        // });

        console.log("MongoDB Connected Successfully! 🚀");
    } catch (error) {
        console.error("Connection Error:", error);
    }
    // finally { await client.close(); } <-- 
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send('Server is running properly');
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});